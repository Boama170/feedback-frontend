'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { CompanyService } from '@/services/companyService'
import { Company } from '@/types/company'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { User } from 'lucide-react'

export default function WorkerPage() {
  const [companyName, setCompanyName] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!companyName.trim()) return

    setLoading(true)
    try {
      const companyService = CompanyService.getInstance()
      let company: Company | undefined = await companyService.getCompanyByName(companyName.trim())

      // If not found in service, check localStorage
      if (!company) {
        const stored = localStorage.getItem('companies')
        if (stored) {
          const storedCompanies: Company[] = JSON.parse(stored)
          company = storedCompanies.find((c) => c.name.toLowerCase() === companyName.trim().toLowerCase())
        }
      }

      if (company) {
        router.push(`/worker/${company.slug}`)
      } else {
        alert('Company not found. Please check the company name.')
      }
    } catch (error) {
      console.error('Error finding company:', error)
      alert('Error finding company. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container mx-auto py-8">
      <div className="max-w-md mx-auto">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center gap-2">
              <User className="h-6 w-6" />
              Worker Access
            </CardTitle>
            <CardDescription>
              Enter your company identifier to access worker features
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="company-name">Company Name</Label>
                <Input
                  id="company-name"
                  type="text"
                  placeholder="e.g., Acme Corporation"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  required
                  disabled={loading}
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Finding Company...' : 'Access Company Feedback'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}