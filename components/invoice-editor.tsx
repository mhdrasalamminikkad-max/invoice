"use client"

import { useState, useRef } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Plus, Trash2, ArrowLeft, Download, Printer, Save } from "lucide-react"
import { type InvoiceData, type InvoiceItem, createEmptyInvoice } from "@/types/invoice"
import Link from "next/link"
import InvoicePreview from "./invoice-preview"
import { useRouter } from "next/navigation"

export function InvoiceEditor() {
  const router = useRouter()
  const [invoice, setInvoice] = useState<InvoiceData>(createEmptyInvoice())
  const previewRef = useRef<{ downloadPDF: () => Promise<void> } | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const updateInvoice = (field: keyof InvoiceData, value: any) => {
    setInvoice((prev) => {
      const updated = { ...prev, [field]: value }

      if (field === "items") {
        const total = updated.items.reduce((sum, item) => sum + item.amount, 0)
        updated.total = total
      }

      return updated
    })
  }

  const updateItem = (id: string, field: keyof InvoiceItem, value: any) => {
    const newItems = invoice.items.map((item) => {
      if (item.id === id) {
        return { ...item, [field]: value }
      }
      return item
    })
    updateInvoice("items", newItems)
  }

  const addItem = () => {
    const newItem: InvoiceItem = {
      id: Date.now().toString(),
      description: "",
      amount: 0,
    }
    updateInvoice("items", [...invoice.items, newItem])
  }

  const removeItem = (id: string) => {
    if (invoice.items.length > 1) {
      updateInvoice(
        "items",
        invoice.items.filter((item) => item.id !== id),
      )
    }
  }

  const saveInvoice = async () => {
    setIsSaving(true)
    try {
      const saved = localStorage.getItem("invoices")
      const invoices = saved ? JSON.parse(saved) : []

      const existingIndex = invoices.findIndex((inv: InvoiceData) => inv.id === invoice.id)
      if (existingIndex > -1) {
        invoices[existingIndex] = invoice
      } else {
        invoices.push(invoice)
      }

      localStorage.setItem("invoices", JSON.stringify(invoices))

      if (previewRef.current) {
        await previewRef.current.downloadPDF()
      }

      router.push("/")
    } catch (error) {
      console.error("[v0] Error saving and downloading:", error)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-slate-50">
      {/* Editor Pane */}
      <div className="w-full lg:w-1/2 lg:h-screen lg:overflow-y-auto p-4 lg:p-8 border-r bg-white print:hidden">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <h1 className="text-2xl font-bold">Create Invoice</h1>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => window.print()} className="gap-2">
              <Printer className="h-4 w-4" />
              Print
            </Button>
            <Button onClick={saveInvoice} disabled={isSaving} className="gap-2">
              {isSaving ? <Save className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
              {isSaving ? "Saving..." : "Save & Download"}
            </Button>
          </div>
        </div>

        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h2 className="text-sm font-black text-slate-400 uppercase tracking-wider">From</h2>
              <Input
                placeholder="Company Name"
                value={invoice.fromCompany}
                onChange={(e) => updateInvoice("fromCompany", e.target.value)}
              />
              <Textarea
                placeholder="Address"
                value={invoice.fromAddress}
                onChange={(e) => updateInvoice("fromAddress", e.target.value)}
              />
              <Input
                placeholder="PAN Number"
                value={invoice.fromPan}
                onChange={(e) => updateInvoice("fromPan", e.target.value)}
              />
            </div>

            <div className="space-y-4">
              <h2 className="text-sm font-black text-slate-400 uppercase tracking-wider">Bill To</h2>
              <Input
                placeholder="Client Company (e.g. SINAIS PARK GLOBAL, KSA)"
                value={invoice.toCompany}
                onChange={(e) => updateInvoice("toCompany", e.target.value)}
              />
              <Textarea
                placeholder="Client Address & Details (e.g. Event Partner – Kerala Startup Fest 26)"
                value={invoice.toAddress}
                onChange={(e) => updateInvoice("toAddress", e.target.value)}
                rows={4}
              />
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-sm font-black text-slate-400 uppercase tracking-wider">Line Items</h2>
            <div className="space-y-4">
              {invoice.items.map((item) => (
                <div key={item.id} className="grid grid-cols-12 gap-2 items-start bg-slate-50 p-3 rounded-lg border">
                  <div className="col-span-8">
                    <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Description</label>
                    <Input
                      placeholder="Item description"
                      value={item.description}
                      onChange={(e) => updateItem(item.id, "description", e.target.value)}
                    />
                  </div>
                  <div className="col-span-3">
                    <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Amount (INR)</label>
                    <Input
                      type="number"
                      value={item.amount}
                      onChange={(e) => updateItem(item.id, "amount", Number(e.target.value))}
                    />
                  </div>
                  <div className="col-span-1 flex items-end justify-center h-full pt-6">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive h-10 w-10"
                      onClick={() => removeItem(item.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
              <Button
                variant="outline"
                size="sm"
                onClick={addItem}
                className="w-full gap-2 border-dashed bg-transparent"
              >
                <Plus className="h-4 w-4" />
                Add Line Item
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t pt-6">
            <div className="space-y-4">
              <h2 className="text-sm font-black text-slate-400 uppercase tracking-wider">Invoice Info</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Invoice #</label>
                  <Input
                    value={invoice.invoiceNumber}
                    onChange={(e) => updateInvoice("invoiceNumber", e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Date</label>
                  <Input value={invoice.date} onChange={(e) => updateInvoice("date", e.target.value)} />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Amount in Words</label>
                <Input
                  value={invoice.amountInWords}
                  onChange={(e) => updateInvoice("amountInWords", e.target.value)}
                  placeholder="e.ai. Rupees One Lakh Only"
                />
              </div>
            </div>
            <div className="space-y-4">
              <h2 className="text-sm font-black text-slate-400 uppercase tracking-wider">Notes</h2>
              <Textarea
                placeholder="Notes for client..."
                value={invoice.notes}
                onChange={(e) => updateInvoice("notes", e.target.value)}
                rows={5}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Preview Pane */}
      <div className="hidden lg:block w-1/2 h-screen overflow-y-auto bg-slate-200 p-8 scrollbar-hide">
        <div className="scale-[0.85] origin-top">
          <InvoicePreview ref={previewRef} invoice={invoice} hideControls />
        </div>
      </div>

      {/* Mobile Preview Trigger */}
      <div className="lg:hidden fixed bottom-4 right-4 print:hidden">
        <Button onClick={() => window.print()} className="rounded-full h-14 w-14 shadow-2xl">
          <Printer className="h-6 w-6" />
        </Button>
      </div>
    </div>
  )
}
