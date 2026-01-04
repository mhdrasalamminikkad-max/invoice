"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Plus, FileText, Trash2 } from "lucide-react"
import Link from "next/link"
import type { InvoiceData } from "@/types/invoice"

export default function HomePage() {
  const [invoices, setInvoices] = useState<InvoiceData[]>([])

  // Load invoices from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("invoices")
    if (saved) {
      try {
        setInvoices(JSON.parse(saved))
      } catch (e) {
        console.error("Failed to parse invoices", e)
      }
    }
  }, [])

  const deleteInvoice = (id: string) => {
    const updated = invoices.filter((inv) => inv.id !== id)
    setInvoices(updated)
    localStorage.setItem("invoices", JSON.stringify(updated))
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-foreground mb-2">Invoice Manager</h1>
            <p className="text-muted-foreground">Create and manage professional invoices</p>
          </div>
          <Link href="/invoice/new">
            <Button size="lg" className="gap-2">
              <Plus className="h-5 w-5" />
              Create Invoice
            </Button>
          </Link>
        </div>

        {invoices.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {invoices.map((invoice) => (
              <Card key={invoice.id} className="p-6 flex flex-col hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <FileText className="h-5 w-5 text-primary" />
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive h-8 w-8"
                    onClick={() => deleteInvoice(invoice.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg mb-1">{invoice.toCompany || invoice.toName || "Unnamed Client"}</h3>
                  <p className="text-sm text-muted-foreground mb-4">#{invoice.invoiceNumber}</p>
                  <div className="flex justify-between items-center mt-4">
                    <span className="text-primary font-bold text-lg">${invoice.total.toLocaleString()}</span>
                    <span className="text-xs bg-muted px-2 py-1 rounded">{invoice.date}</span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <div className="flex flex-col items-center gap-4">
              <div className="h-24 w-24 rounded-full bg-muted flex items-center justify-center">
                <FileText className="h-12 w-12 text-muted-foreground" />
              </div>
              <div>
                <h2 className="text-2xl font-semibold mb-2">No invoices yet</h2>
                <p className="text-muted-foreground mb-6">Get started by creating your first professional invoice</p>
                <Link href="/invoice/new">
                  <Button size="lg" className="gap-2">
                    <Plus className="h-5 w-5" />
                    Create Your First Invoice
                  </Button>
                </Link>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}
