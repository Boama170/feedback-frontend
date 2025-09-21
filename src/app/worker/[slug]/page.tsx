'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { CompanyService } from '@/services/companyService'
import { Company } from '@/types/company'
import { FeedbackTable } from '@/components/feedback-table'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import QRCode from 'qrcode'
import Image from 'next/image'
import Link from 'next/link'
import { QrCode, MessageSquare, ArrowLeft, Download, Printer, Share } from 'lucide-react'
import { toast } from 'sonner'

export default function WorkerCompanyPage() {
  const params = useParams()
  const slug = params?.slug as string
  const [company, setCompany] = useState<Company | null>(null)
  const [loading, setLoading] = useState(true)
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('')
  const [qrDialogOpen, setQrDialogOpen] = useState(false)
  const [generatingQR, setGeneratingQR] = useState(false)

  const generateFeedbackQR = async () => {
    if (!company) return

    setGeneratingQR(true)
    try {
      const feedbackUrl = `${window.location.origin}/companies/${company.slug}/form`
      const qrDataUrl = await QRCode.toDataURL(feedbackUrl, {
        width: 300,
        margin: 2,
        color: {
          dark: "#000000",
          light: "#FFFFFF",
        },
      })
      setQrCodeUrl(qrDataUrl)
      setQrDialogOpen(true)
      toast.success("QR code generated successfully!")
    } catch (error) {
      console.error("Error generating QR code:", error)
      toast.error("Failed to generate QR code")
    } finally {
      setGeneratingQR(false)
    }
  }

  const downloadQRCode = () => {
    if (qrCodeUrl && company) {
      const link = document.createElement("a")
      link.download = `${company.slug}-feedback-qr-code.png`
      link.href = qrCodeUrl
      link.click()
      toast.success("QR code downloaded!")
    }
  }

  const printQRCode = () => {
    if (qrCodeUrl && company) {
      const printWindow = window.open("", "_blank")
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>${company.name} Feedback QR Code</title>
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
                <h2>${company.name} Feedback</h2>
                <img src="${qrCodeUrl}" alt="QR Code" />
                <p>Scan to give feedback</p>
              </div>
            </body>
          </html>
        `)
        printWindow.document.close()
        printWindow.print()
      }
    }
  }

  const shareQRCode = async () => {
    if (company) {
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
        try {
          await navigator.clipboard.writeText(feedbackUrl)
          toast.success("Feedback link copied to clipboard!")
        } catch (error) {
          console.error("Failed to copy link:", error)
          toast.error("Failed to copy link")
        }
      }
    }
  }

  useEffect(() => {
    async function fetchCompany() {
      setLoading(true)
      const companyService = CompanyService.getInstance()
      let data = await companyService.getCompanyBySlug(slug)

      // If not found in service, check localStorage
      if (!data) {
        const stored = localStorage.getItem('companies')
        if (stored) {
          const storedCompanies: Company[] = JSON.parse(stored)
          data = storedCompanies.find((company) => company.slug === slug)
        }
      }

      if (data) {
        setCompany(data)
      }
      setLoading(false)
    }
    if (slug) fetchCompany()
  }, [slug])

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <h1 className="text-xl font-semibold text-gray-900">Loading...</h1>
        </div>
      </main>
    )
  }

  if (!company) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-xl font-semibold text-gray-900">Company not found</h1>
          <p className="text-muted-foreground mt-2">Please check the company name and try again.</p>
          <Link href="/worker" className="inline-block mt-4">
            <Button variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Worker Access
            </Button>
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-gray-100 py-8 px-4">
      <div className="container mx-auto max-w-6xl">
        <Link href="/worker" className="flex gap-2 text-sm mb-6">
          <ArrowLeft className="w-4 h-4" />
          Back
        </Link>

        <div className="mb-6 text-center">
          <h1 className="text-3xl font-bold text-gray-900">{company.name} Feedback</h1>
        </div>

        <FeedbackTable companyName={company.name} />

        <div className="mt-8 flex justify-center gap-4">
          <Button
            onClick={generateFeedbackQR}
            disabled={generatingQR}
            className="flex items-center gap-2"
          >
            <QrCode className="h-4 w-4" />
            {generatingQR ? 'Generating...' : 'Generate QR Code'}
          </Button>
          <Link href={`/companies/${slug}/form`}>
            <Button variant="secondary" className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Give Feedback
            </Button>
          </Link>
        </div>

        <Dialog open={qrDialogOpen} onOpenChange={setQrDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>{company?.name} Feedback QR Code</DialogTitle>
            </DialogHeader>
            {qrCodeUrl && (
              <div className="flex flex-col items-center space-y-4">
                <div className="bg-white p-4 rounded-lg shadow-sm border">
                  <Image
                    src={qrCodeUrl}
                    alt="Feedback QR Code"
                    width={256}
                    height={256}
                    className="w-64 h-64"
                  />
                </div>
                <p className="text-sm text-muted-foreground text-center">
                  Scan this QR code to access the feedback form for {company?.name}
                </p>
                <div className="flex gap-2">
                  <Button onClick={downloadQRCode} variant="outline" size="sm">
                    <Download className="mr-2 h-4 w-4" />
                    Download
                  </Button>
                  <Button onClick={printQRCode} variant="outline" size="sm">
                    <Printer className="mr-2 h-4 w-4" />
                    Print
                  </Button>
                  <Button onClick={shareQRCode} variant="outline" size="sm">
                    <Share className="mr-2 h-4 w-4" />
                    Share
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </main>
  )
}