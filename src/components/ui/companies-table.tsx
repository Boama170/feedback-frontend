"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Download, Eye, Printer, QrCode, Copy, Plus, Share, Search } from "lucide-react"
import { useRouter } from "next/navigation"
import QRCode from 'qrcode'
import Image from "next/image"
import { Company } from "@/types/company"
import { companies as defaultCompanies } from "@/data/companies"
import { toast } from "sonner"

interface CompaniesTableProps {
  companies?: Company[]
  onViewFeedback: (company: Company) => void
}

export function CompaniesTable({ companies: propCompanies }: CompaniesTableProps) {
  const router = useRouter()
  const [companies, setCompanies] = useState<Company[]>([])
  const [searchTerm, setSearchTerm] = useState("")

  const filteredCompanies = companies.filter(company =>
    company.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  useEffect(() => {
    const stored = localStorage.getItem('companies')
    if (stored) {
      setCompanies(JSON.parse(stored))
    } else {
      const initial = propCompanies || defaultCompanies
      setCompanies(initial)
      localStorage.setItem('companies', JSON.stringify(initial))
    }
  }, [propCompanies])

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [newCompany, setNewCompany] = useState({
    name: "",
  })
    const [isQrDialogOpen, setIsQrDialogOpen] = useState(false)
    const [selectedCompany, setSelectedCompany] = useState<Company | null>(null)
    const [qrCodeUrl, setQrCodeUrl] = useState("")


  const handleAddCompany = () => {
    if (newCompany.name) {
      const company: Company = {
        id: Date.now().toString(),
        name: newCompany.name,
        slug: newCompany.name.toLowerCase().replace(/\s+/g, "-"),
        feedbackUrl: `/${newCompany.name.toLowerCase().replace(/\s+/g, "-")}/feedback`,
      }
      const updated = [...companies, company]
      setCompanies(updated)
      localStorage.setItem('companies', JSON.stringify(updated))
      setNewCompany({ name: "" })
      setIsAddDialogOpen(false)
    }
  }



    useEffect(() => {
        if (selectedCompany) {
            const generate = async () => {
                try {
                    const feedbackUrl = `${window.location.origin}/companies/${selectedCompany.slug}/form`
                    const url = await QRCode.toDataURL(feedbackUrl, {
                        width: 300,
                        margin: 2,
                        color: {
                            dark: "#000000",
                            light: "#FFFFFF",
                        },
                    })
                    setQrCodeUrl(url)
                } catch (error) {
                    console.error("Error generating QR code:", error)
                }
            }
            generate()
        }
    }, [selectedCompany])

    const handleQrCodeClick = (company: Company) => {
        setSelectedCompany(company)
        setIsQrDialogOpen(true)
    }

    const downloadQRCode = () => {
        if (qrCodeUrl && selectedCompany) {
            const link = document.createElement("a")
            link.download = `${selectedCompany.slug}-qr-code.png`
            link.href = qrCodeUrl
            link.click()
        }
    }

    const printQRCode = () => {
        if (qrCodeUrl && selectedCompany) {
            const printWindow = window.open("", "_blank")
            if (printWindow) {
                printWindow.document.write(`
            <html>
              <head>
                <title>${selectedCompany.name} QR Code</title>
                <style>
                  body {
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    min-height: 100vh;
                    margin: 0;
                    font-family: Arial, sans-serif;
                  }
                  .qr-container {
                    text-align: center;
                    padding: 20px;
                  }
                  img {
                    max-width: 100%;
                    height: auto;
                  }
                </style>
              </head>
              <body>
                <div class="qr-container">
                  <h2>${selectedCompany.name} Feedback</h2>
                  <img src="${qrCodeUrl}" alt="QR Code" />
                  <p>Scan to provide feedback</p>
                </div>
              </body>
            </html>
          `)
                printWindow.document.close()
                printWindow.print()
            }
        }
    }

    const copyFeedbackLink = async (company: Company) => {
        const feedbackUrl = `${window.location.origin}/companies/${company.slug}/form`
        try {
            await navigator.clipboard.writeText(feedbackUrl)
            toast.success("Feedback link copied to clipboard!")
        } catch (error) {
            console.error("Failed to copy link:", error)
            toast.error("Failed to copy link")
        }
    }

    const shareQRCode = async (company: Company) => {
        const feedbackUrl = `${window.location.origin}/companies/${company.slug}/form`
        if (navigator.share) {
            try {
                await navigator.share({
                    title: `${company.name} Feedback`,
                    text: `Scan the QR code or use this link to provide feedback for ${company.name}`,
                    url: feedbackUrl,
                })
                toast.success("Shared successfully!")
            } catch (error) {
                console.error("Error sharing:", error)
                toast.error("Failed to share")
            }
        } else {
            // Fallback: copy to clipboard
            await copyFeedbackLink(company)
        }
    }
  
  return (
    <TooltipProvider>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Companies</CardTitle>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  Add Company
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Company</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="company-name">Company Name</Label>
                    <Input
                      id="company-name"
                      value={newCompany.name}
                      onChange={(e) => setNewCompany({ ...newCompany, name: e.target.value })}
                      placeholder="Enter company name"
                    />
                  </div>
                  <Button onClick={handleAddCompany} className="w-full">
                    Add Company
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-2 mb-4">
            <Search className="h-4 w-4" />
            <Input
              placeholder="Search companies..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Company</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCompanies.map((company) => (
                <TableRow key={company.id}>
                  <TableCell className="font-medium">{company.name}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                        <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="ghost" size="sm" onClick={() => copyFeedbackLink(company)}>
                            <Copy className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Copy Feedback Link</p>
                        </TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="ghost" size="sm" onClick={() => handleQrCodeClick(company)}>
                            <QrCode className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Generate QR Code</p>
                        </TooltipContent>
                      </Tooltip>

                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="ghost" size="sm" onClick={() => router.push(`/companies/${company.slug}/feedback`)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>View Feedback</p>
                        </TooltipContent>
                      </Tooltip>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
        <Dialog open={isQrDialogOpen} onOpenChange={setIsQrDialogOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>QR Code for {selectedCompany?.name}</DialogTitle>
                </DialogHeader>
                {qrCodeUrl ? (
                    <div className="flex flex-col items-center gap-4">
                        <Image src={qrCodeUrl} alt={`QR Code for ${selectedCompany?.name}`} width={300} height={300} />
                        <div className="flex gap-2">
                            <Button onClick={downloadQRCode}><Download className="mr-2 h-4 w-4" /> Download</Button>
                            <Button onClick={printQRCode}><Printer className="mr-2 h-4 w-4" /> Print</Button>
                            <Button onClick={() => shareQRCode(selectedCompany!)}><Share className="mr-2 h-4 w-4" /> Share</Button>
                        </div>
                    </div>
                ) : (
                    <p>Generating QR code...</p>
                )}
            </DialogContent>
        </Dialog>
    </TooltipProvider>
  )
}