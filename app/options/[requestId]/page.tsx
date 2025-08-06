"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useRouter } from 'next/navigation'
import { ThemeToggle } from "@/components/theme-toggle"
import { useRequests } from "@/context/request-context" // Import useRequests

interface OptionsPageProps {
  params: {
    requestId: string
  }
}

interface SubmittedOption {
  putPrice: number
  callPrice: number
  timestamp: string
}

export default function OptionsPage({ params }: OptionsPageProps) {
  const { requestId } = params
  const router = useRouter()
  const { updateRequestStatus } = useRequests() // Use updateRequestStatus from context

  const [currentBtcPrice, setCurrentBtcPrice] = useState<number>(0)
  const [putPrice, setPutPrice] = useState<string>("")
  const [callPrice, setCallPrice] = useState<string>("")
  const [submittedOptions, setSubmittedOptions] = useState<SubmittedOption[]>([])

  // Simulate real-time Bitcoin price updates
  useEffect(() => {
    // Initial price
    setCurrentBtcPrice(Math.random() * (70000 - 60000) + 60000)

    const interval = setInterval(() => {
      setCurrentBtcPrice(prevPrice => {
        const change = (Math.random() - 0.5) * 1000; // Random change between -500 and +500
        return Math.max(50000, Math.round((prevPrice + change) * 100) / 100); // Keep price realistic
      })
    }, 3000) // Update every 3 seconds

    return () => clearInterval(interval)
  }, [])

  const handleSubmitOptions = (e: React.FormEvent) => {
    e.preventDefault()
    const parsedPutPrice = parseFloat(putPrice)
    const parsedCallPrice = parseFloat(callPrice)

    if (isNaN(parsedPutPrice) || isNaN(parsedCallPrice) || parsedPutPrice <= 0 || parsedCallPrice <= 0) {
      alert("Please enter valid positive numbers for put and call prices.")
      return
    }

    const newOption: SubmittedOption = {
      putPrice: parsedPutPrice,
      callPrice: parsedCallPrice,
      timestamp: new Date().toLocaleString(),
    }

    setSubmittedOptions((prevOptions) => [...prevOptions, newOption])
    setPutPrice("")
    setCallPrice("")
    alert("Options submitted successfully!")

    // Update the status of the request in the global state
    updateRequestStatus(requestId, 'Options Set')
  }

  return (
    <div className="flex flex-col items-center p-4 md:p-8 min-h-screen bg-background text-foreground">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <Card className="w-full max-w-4xl shadow-lg mb-8">
        <CardHeader>
          <CardTitle>Set Options for Request ID: {requestId}</CardTitle>
          <CardDescription>
            Configure your put and call prices for Bitcoin based on the current market.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Current Bitcoin Price */}
          <Card className="p-4">
            <CardTitle className="text-xl mb-2">Current Bitcoin Price</CardTitle>
            <CardDescription>Price updates every few seconds.</CardDescription>
            <div className="text-5xl font-bold text-primary mt-4">
              ${currentBtcPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className="w-full h-48 bg-muted rounded-md flex items-center justify-center text-muted-foreground mt-4">
              [Dynamic Bitcoin Price Graph Here]
              <br />
              (Integration with charting library like Recharts or Chart.js would go here)
            </div>
          </Card>

          {/* Put/Call Price Selection Form */}
          <Card className="p-4">
            <CardTitle className="text-xl mb-4">Set Your Options</CardTitle>
            <form onSubmit={handleSubmitOptions} className="grid gap-4 md:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="put-price">Put Price</Label>
                <Input
                  id="put-price"
                  type="number"
                  step="0.01"
                  placeholder="e.g., 60000"
                  value={putPrice}
                  onChange={(e) => setPutPrice(e.target.value)}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="call-price">Call Price</Label>
                <Input
                  id="call-price"
                  type="number"
                  step="0.01"
                  placeholder="e.g., 70000"
                  value={callPrice}
                  onChange={(e) => setCallPrice(e.target.value)}
                  required
                />
              </div>
              <div className="md:col-span-2">
                <Button type="submit" className="w-full">Submit Options</Button>
              </div>
            </form>
          </Card>

          {/* Submitted Options */}
          <Card className="p-4">
            <CardTitle className="text-xl mb-4">Submitted Options</CardTitle>
            {submittedOptions.length === 0 ? (
              <p className="text-center text-muted-foreground">No options submitted yet for this request.</p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Put Price</TableHead>
                      <TableHead>Call Price</TableHead>
                      <TableHead>Submission Time</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {submittedOptions.map((option, index) => (
                      <TableRow key={index}>
                        <TableCell>${option.putPrice.toLocaleString()}</TableCell>
                        <TableCell>${option.callPrice.toLocaleString()}</TableCell>
                        <TableCell>{option.timestamp}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </Card>

          <Button onClick={() => router.back()} className="w-full">
            Go Back to Whitelist Requests
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
