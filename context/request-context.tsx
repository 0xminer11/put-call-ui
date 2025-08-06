"use client"

import React, { createContext, useState, useContext, ReactNode } from 'react'

interface WhitelistRequest {
  id: string
  connectedWallet: string
  assetType: string
  collateralWallet: string
  status: 'Pending' | 'Approved' | 'Rejected' | 'Options Set' // Added 'Options Set'
}

interface RequestContextType {
  requests: WhitelistRequest[]
  addRequest: (request: WhitelistRequest) => void
  updateRequestStatus: (id: string, newStatus: WhitelistRequest['status']) => void
}

const RequestContext = createContext<RequestContextType | undefined>(undefined)

export function RequestProvider({ children }: { children: ReactNode }) {
  const [requests, setRequests] = useState<WhitelistRequest[]>([])

  const addRequest = (request: WhitelistRequest) => {
    setRequests((prevRequests) => [...prevRequests, request])
  }

  const updateRequestStatus = (id: string, newStatus: WhitelistRequest['status']) => {
    setRequests((prevRequests) =>
      prevRequests.map((req) =>
        req.id === id ? { ...req, status: newStatus } : req
      )
    )
  }

  return (
    <RequestContext.Provider value={{ requests, addRequest, updateRequestStatus }}>
      {children}
    </RequestContext.Provider>
  )
}

export function useRequests() {
  const context = useContext(RequestContext)
  if (context === undefined) {
    throw new Error('useRequests must be used within a RequestProvider')
  }
  return context
}
