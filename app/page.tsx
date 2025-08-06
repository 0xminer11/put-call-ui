"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useRouter } from 'next/navigation'
import { useRequests } from "@/context/request-context" // Import useRequests

export default function WhitelistPage() {
  const [connectedWallet, setConnectedWallet] = useState("")
  const [assetType, setAssetType] = useState<string | undefined>(undefined)
  const [collateralWallet, setCollateralWallet] = useState("")
  const router = useRouter()
  const { requests, addRequest } = useRequests() // Use requests from context

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!connectedWallet || !assetType || !collateralWallet) {
      alert("Please fill all fields.")
      return
    }

    const newRequest = {
      id: `req-${Date.now()}`,
      connectedWallet,
      assetType,
      collateralWallet,
      status: 'Approved', // Requests are approved by default
    }

    addRequest(newRequest) // Add request via context
    // Clear form fields
    setConnectedWallet("")
    setAssetType(undefined)
    setCollateralWallet("")
  }

  const handleSetOptions = (requestId: string) => {
    router.push(`/options/${requestId}`)
  }

  return (
    <div className="flex flex-col items-center p-4 md:p-8 min-h-screen bg-gray-50">
      <Card className="w-full max-w-2xl mb-8 shadow-lg">
        <CardHeader>
          <CardTitle>Whitelist Request</CardTitle>
          <CardDescription>Fill out the form to request whitelist access for options trading.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="connected-wallet">Connected Wallet Address</Label>
              <Input
                id="connected-wallet"
                placeholder="0x..."
                value={connectedWallet}
                onChange={(e) => setConnectedWallet(e.target.value)}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="asset-type">Asset Type</Label>
              <Select value={assetType} onValueChange={setAssetType} required>
                <SelectTrigger id="asset-type">
                  <SelectValue placeholder="Select asset type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BTC">Bitcoin (BTC)</SelectItem>
                  <SelectItem value="ETH">Ethereum (ETH)</SelectItem>
                  <SelectItem value="USDC">USD Coin (USDC)</SelectItem>
                  <SelectItem value="SOL">Solana (SOL)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="collateral-wallet">Wallet Address for Collateral Lock</Label>
              <Input
                id="collateral-wallet"
                placeholder="0x..."
                value={collateralWallet}
                onChange={(e) => setCollateralWallet(e.target.value)}
                required
              />
            </div>
            <Button type="submit" className="w-full">Submit Request</Button>
          </form>
        </CardContent>
      </Card>

      <Card className="w-full max-w-4xl shadow-lg">
        <CardHeader>
          <CardTitle>Your Whitelist Requests</CardTitle>
          <CardDescription>View the status of your submitted whitelist requests.</CardDescription>
        </CardHeader>
        <CardContent>
          {requests.length === 0 ? (
            <p className="text-center text-muted-foreground">No requests submitted yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Request ID</TableHead>
                    <TableHead>Connected Wallet</TableHead>
                    <TableHead>Asset Type</TableHead>
                    <TableHead>Collateral Wallet</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {requests.map((request) => (
                    <TableRow key={request.id}>
                      <TableCell className="font-medium">{request.id}</TableCell>
                      <TableCell className="truncate max-w-[150px]">{request.connectedWallet}</TableCell>
                      <TableCell>{request.assetType}</TableCell>
                      <TableCell className="truncate max-w-[150px]">{request.collateralWallet}</TableCell>
                      <TableCell>
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            request.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                            request.status === 'Approved' ? 'bg-green-100 text-green-800' :
                            request.status === 'Options Set' ? 'bg-blue-100 text-blue-800' :
                            'bg-red-100 text-red-800'
                          }`}
                        >
                          {request.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        {request.status === 'Approved' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleSetOptions(request.id)}
                          >
                            Set Options
                          </Button>
                        )}
                        {request.status === 'Options Set' && (
                          <Button
                            variant="outline"
                            size="sm"
                            disabled // Disable if options are already set
                          >
                            Options Set
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
        <CardFooter className="text-sm text-muted-foreground">
          Requests are stored locally in your browser for demonstration purposes.
        </CardFooter>
      </Card>
    </div>
  )
}
