"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Plus } from "lucide-react"

export function InvoiceManager() {
  const [isCreating, setIsCreating] = useState(false)

  if (!isCreating) {
    return (
      <Card className="flex flex-col items-center justify-center p-12 text-center">
        <div className="mb-4 rounded-full bg-primary/10 p-4">
          <Plus className="h-8 w-8 text-primary" />
        </div>
        <h2 className="mb-2 text-xl font-semibold">No invoices yet</h2>
        <p className="mb-6 text-muted-foreground">Create your first invoice to get started.</p>
        <Button onClick={() => setIsCreating(true)} size="lg">
          Create New Invoice
        </Button>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={() => setIsCreating(false)}>
        ← Back to Dashboard
      </Button>
      <div className="text-center text-muted-foreground italic">
        Invoice editor component will be implemented in the next step.
      </div>
    </div>
  )
}
