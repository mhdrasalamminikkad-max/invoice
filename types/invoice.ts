export interface InvoiceItem {
  id: string
  description: string
  amount: number
}

export interface InvoiceData {
  id: string
  invoiceNumber: string
  date: string
  dueDate: string
  fromCompany: string
  fromAddress: string
  fromCity: string
  fromZip: string
  fromCountry: string
  toCompany: string
  toName: string
  toAddress: string
  toCity: string
  toZip: string
  fromPan: string
  amountInWords: string
  subtotal: number
  taxRate: number
  tax: number
  total: number
  notes: string
  terms: string
  items: InvoiceItem[]
}

export function createEmptyInvoice(): InvoiceData {
  const today = new Date().toISOString().split("T")[0]
  const nextMonth = new Date()
  nextMonth.setMonth(nextMonth.getMonth() + 1)
  const dueDate = nextMonth.toISOString().split("T")[0]

  return {
    id: Date.now().toString(),
    invoiceNumber: "KEF/KSF26/001",
    date: "31-12-2025",
    dueDate: dueDate,
    fromCompany: "Kerala Economic Forum",
    fromAddress: "Level 2, Venture Arcade, Mavoor Rd, above Croma,\nThondayad, Kozhikode, Kerala 673016",
    fromCity: "Kozhikode",
    fromZip: "673016",
    fromCountry: "India",
    fromPan: "AAMCK4555F",
    amountInWords: "Rupees One Lakh Only",
    toCompany: "",
    toName: "",
    toAddress: "",
    toCity: "",
    toZip: "",
    subtotal: 0,
    taxRate: 0,
    tax: 0,
    total: 100000,
    notes: "",
    terms: "",
    items: [
      {
        id: "1",
        description: "Event Partnership – Kerala Startup Fest 26",
        amount: 100000,
      },
    ],
  }
}
