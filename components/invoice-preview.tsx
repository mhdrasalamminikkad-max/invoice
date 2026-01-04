"use client"

import type React from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Download, Printer, Upload, ImageIcon, FileText } from "lucide-react"
import type { InvoiceData } from "@/types/invoice"
import { useRef, useState, forwardRef, useImperativeHandle } from "react"
import { cn } from "@/lib/utils"
import html2canvas from "html2canvas"
import jsPDF from "jspdf"

const DEFAULT_LETTERHEAD = "/images/ksf-20letter-20head-20innn-20-283-29.png"

interface InvoicePreviewProps {
  invoice: InvoiceData
  onBack?: () => void
  onSave?: () => void
  hideControls?: boolean
}

const InvoicePreview = forwardRef(({ invoice, onBack, onSave, hideControls = false }: InvoicePreviewProps, ref) => {
  const [backgroundImage, setBackgroundImage] = useState<string | null>(DEFAULT_LETTERHEAD)
  const [isGenerating, setIsGenerating] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const printRef = useRef<HTMLDivElement>(null)

  const handlePrint = () => {
    window.print()
  }

  useImperativeHandle(ref, () => ({
    downloadPDF: handleDownloadPDF,
  }))

  const handleDownloadPDF = async () => {
    if (!printRef.current) return
    setIsGenerating(true)

    try {
      const element = printRef.current
      console.log("[v0] Starting clean PDF generation")

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true, // Set to true to allow cross-origin images like the letterhead
        backgroundColor: "#ffffff",
        logging: true,
        imageTimeout: 15000,
        onclone: (clonedDoc) => {
          const allElements = clonedDoc.getElementsByTagName("*")
          for (let i = 0; i < allElements.length; i++) {
            const el = allElements[i] as HTMLElement

            const styles = window.getComputedStyle(el)
            const color = styles.color
            const bgColor = styles.backgroundColor
            const borderColor = styles.borderColor

            if (color.includes("oklch")) el.style.color = "#000000"
            if (bgColor.includes("oklch")) el.style.backgroundColor = "transparent"
            if (borderColor.includes("oklch")) el.style.borderColor = "#e5e5e5"

            // Normalize font styles to prevent distortion
            el.style.fontFamily = "Helvetica, Arial, sans-serif"
            el.style.letterSpacing = "0" // Explicitly reset letter spacing to 0
            el.style.fontVariantLigatures = "none"
            el.style.textRendering = "auto" // Use auto instead of optimizeLegibility for html2canvas stability
          }
        },
      })

      const imgData = canvas.toDataURL("image/jpeg", 0.95) // Reduced quality slightly for better compatibility

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "pt", // Use points for precise scaling
        format: "a4",
      })

      const pdfWidth = pdf.internal.pageSize.getWidth()
      const pdfHeight = pdf.internal.pageSize.getHeight()

      pdf.addImage(imgData, "JPEG", 0, 0, pdfWidth, pdfHeight, undefined, "FAST")
      pdf.save(`Invoice_${invoice.invoiceNumber || "New"}.pdf`)
    } catch (error: any) {
      console.error("[v0] Error generating PDF:", error.message || error)
    } finally {
      setIsGenerating(false)
    }
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        setBackgroundImage(event.target?.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <div className={cn("container mx-auto px-4 py-8 max-w-5xl print:p-0", hideControls && "p-0 max-w-none")}>
      {!hideControls && (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 print:hidden">
          <Button variant="ghost" onClick={onBack} className="gap-2 self-start">
            <ArrowLeft className="h-4 w-4" />
            Back to Editor
          </Button>
          <div className="flex flex-wrap gap-4">
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
            <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="gap-2 bg-transparent">
              {backgroundImage ? <ImageIcon className="h-4 w-4" /> : <Upload className="h-4 w-4" />}
              {backgroundImage ? "Change Background" : "Upload Letterhead"}
            </Button>
            <Button
              variant="outline"
              onClick={handleDownloadPDF}
              disabled={isGenerating}
              className="gap-2 bg-transparent"
            >
              <FileText className="h-4 w-4" />
              {isGenerating ? "Generating..." : "Download PDF"}
            </Button>
            <Button variant="outline" onClick={handlePrint} className="gap-2 bg-transparent">
              <Printer className="h-4 w-4" />
              Print
            </Button>
            <Button onClick={onSave} className="gap-2">
              <Download className="h-4 w-4" />
              Save & Finish
            </Button>
          </div>
        </div>
      )}

      <div ref={printRef} className="print:m-0 print:p-0">
        <Card className="max-w-[800px] mx-auto overflow-hidden shadow-xl border-none print:shadow-none bg-white min-h-[1100px] flex flex-col relative shrink-0">
          {backgroundImage && (
            <div className="absolute inset-0 z-0">
              <img
                src={backgroundImage || "/placeholder.svg"}
                alt="Letterhead background"
                className="w-full h-full object-contain" // Ensuring object-contain is used for both preview and export
                crossOrigin="anonymous" // Added crossOrigin for html2canvas
              />
            </div>
          )}

          <div
            className={cn(
              "z-10 flex-1 flex flex-col transition-all duration-300 text-black font-sans",
              backgroundImage ? "pl-28 pr-16 pt-56 pb-40 bg-transparent" : "p-12",
            )}
          >
            <div className="flex flex-col items-center mb-8">
              <h1 className="text-[28px] font-bold mb-6 tracking-[0.2em] uppercase text-center">INVOICE</h1>

              <div className="w-full flex justify-end">
                <table className="border-collapse border border-slate-300 w-full max-w-[340px] text-[13px]">
                  <tbody>
                    <tr>
                      <td className="border border-slate-300 px-4 py-2 bg-[#f8f9fa] w-1/2 font-medium">
                        Invoice Date:
                      </td>
                      <td className="border border-slate-300 px-4 py-2">{invoice.date}</td>
                    </tr>
                    <tr>
                      <td className="border border-slate-300 px-4 py-2 bg-[#f8f9fa] font-medium">Invoice No:</td>
                      <td className="border border-slate-300 px-4 py-2 uppercase">{invoice.invoiceNumber}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="space-y-8 mb-10">
              <div>
                <h3 className="text-[14px] font-bold italic mb-3">From:</h3>
                <div className="text-[14px] leading-[1.6]">
                  <p className="font-semibold">{invoice.fromCompany}</p>
                  <p className="whitespace-pre-line text-slate-700">{invoice.fromAddress}</p>
                  <p className="font-medium">PAN: {invoice.fromPan}</p>
                </div>
              </div>

              <div>
                <h3 className="text-[14px] font-bold italic mb-3">Bill To:</h3>
                <div className="text-[14px] leading-[1.6]">
                  <p className="font-semibold">{invoice.toCompany || "CLIENT NAME"}</p>
                  <p className="whitespace-pre-line text-slate-700">{invoice.toAddress}</p>
                </div>
              </div>
            </div>

            <div className="mb-8">
              <table className="w-full border-collapse border border-slate-300">
                <thead>
                  <tr className="bg-[#e9ecef]">
                    <th className="border border-slate-300 px-5 py-2.5 text-left text-[13px] font-bold">Description</th>
                    <th className="border border-slate-300 px-5 py-2.5 text-right text-[13px] font-bold w-44">
                      Amount (INR)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.items.map((item) => (
                    <tr key={item.id}>
                      <td className="border border-slate-300 px-5 py-3 text-[14px]">{item.description}</td>
                      <td className="border border-slate-300 px-5 py-3 text-right text-[14px]">
                        {item.amount.toLocaleString("en-IN")}
                      </td>
                    </tr>
                  ))}
                  <tr className="font-bold">
                    <td className="border border-slate-300 px-5 py-2.5 text-[14px] bg-[#f8f9fa]">Total Amount</td>
                    <td className="border border-slate-300 px-5 py-2.5 text-right text-[14px] bg-[#f8f9fa]">
                      Rs. {invoice.total.toLocaleString("en-IN")}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="space-y-10 mt-6 text-[14px]">
              <p className="leading-relaxed">
                Amount in words: <span className="font-bold">{invoice.amountInWords}</span>
              </p>

              <div className="pt-8">
                <p className="mb-16 italic opacity-80">For Kerala Economic Forum</p>
                <p className="font-bold border-t border-slate-200 pt-2 inline-block min-w-[200px]">
                  Authorized Signatory
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <style jsx global>{`
        @media print {
          body {
            background-color: white !important;
          }
          .container {
            max-width: 100% !important;
            padding: 0 !important;
          }
          .shadow-xl {
            box-shadow: none !important;
          }
        }
      `}</style>
    </div>
  )
})

InvoicePreview.displayName = "InvoicePreview"

export default InvoicePreview
