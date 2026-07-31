import React, { useState } from 'react'
import { 
  Plus, 
  Search, 
  MoreVertical, 
  AlertTriangle, 
  CheckCircle, 
  FileText,
  User,
  Calendar,
  TrendingUp,
  TrendingDown,
  Play,
  Square,
  Users,
  Zap,
  Edit,
  Trash2,
  ArrowRight,
  CheckCircle2,
  UserX
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from '@/components/ui/dropdown-menu'
import { 
  useServiceTickets, 
  useUpdateServiceTicket,
  useDeleteServiceTicket
} from '@/hooks/useAdvancedFeatures'
import { ServiceTicket } from '@/types/database'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'

interface ServiceTicketsTabProps {
  onAddTicket?: () => void;
}

// Enhanced workflow status transitions with proper types
type TicketStatus = 'open' | 'assigned' | 'in_progress' | 'waiting_customer' | 'resolved' | 'closed'



const statusWorkflow: Record<TicketStatus, TicketStatus[]> = {
  open: ['assigned', 'closed'],
  assigned: ['in_progress', 'waiting_customer', 'closed'],
  in_progress: ['waiting_customer', 'resolved', 'closed'],
  waiting_customer: ['in_progress', 'resolved', 'closed'],
  resolved: ['closed'],
  closed: []
}



const priorityColors = {
  low: 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300',
  medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300',
  high: 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-300',
  critical: 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300',
  emergency: 'bg-red-200 text-red-900 dark:bg-red-900/40 dark:text-red-200'
}

const statusColors = {
  open: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200',
  assigned: 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300',
  in_progress: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300',
  waiting_customer: 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300',
  resolved: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300',
  closed: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
}



export default function ServiceTicketsTab({ onAddTicket }: ServiceTicketsTabProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [priorityFilter, setPriorityFilter] = useState<string>('all')

  const [assignedFilter, setAssignedFilter] = useState<string>('all')
  const [selectedTickets, setSelectedTickets] = useState<Set<string>>(new Set())
  const [showBulkActions, setShowBulkActions] = useState(false)

  const [showTimeTracking, setShowTimeTracking] = useState<string | null>(null)
  const [timeTrackingData, setTimeTrackingData] = useState<Record<string, {startTime: Date | null, elapsed: number}>>({})
  
  // Edit modal state
  const [showEditModal, setShowEditModal] = useState(false)
  const [editingTicket, setEditingTicket] = useState<ServiceTicket | null>(null)
  const [editFormData, setEditFormData] = useState({
    title: '',
    description: '',
    priority: '',
    ticket_type: '',
    estimated_hours: '',
    internal_notes: ''
  })

  const { data: tickets, isLoading: ticketsLoading } = useServiceTickets()
  const updateTicket = useUpdateServiceTicket()
  const deleteTicket = useDeleteServiceTicket()

  // Fetch users for assignment
  const { data: users } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('users')
        .select('id, first_name, last_name, role')
        .eq('status', 'active')
        .order('first_name')
      
      if (error) throw error
      return data || []
    }
  })

  // Enhanced filtering with assignment
  const filteredTickets = tickets?.filter(ticket => {
    const matchesSearch = 
      ticket.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ticket.ticket_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ticket.customers?.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ticket.customers?.last_name?.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === 'all' || ticket.status === statusFilter
    const matchesPriority = priorityFilter === 'all' || ticket.priority === priorityFilter

    const matchesAssigned = assignedFilter === 'all' || 
      (assignedFilter === 'unassigned' ? !ticket.assigned_to : ticket.assigned_to === assignedFilter)

    return matchesSearch && matchesStatus && matchesPriority && matchesAssigned
  }) || []

  // Enhanced statistics
  const getStatusCount = (status: string) => {
    return tickets?.filter(ticket => ticket.status === status).length || 0
  }

  // SLA tracking and performance metrics
  const getSLAMetrics = () => {
    if (!tickets) return { responseTime: 0, resolutionTime: 0, slaBreaches: 0 }
    
    let totalResponseTime = 0
    let totalResolutionTime = 0
    let slaBreaches = 0
    let responseCount = 0
    let resolutionCount = 0
    
    tickets.forEach(ticket => {
      const created = new Date(ticket.created_at)
      const updated = new Date(ticket.updated_at)
      
      // Response time (time to first assignment or status change)
      if (ticket.assigned_to || ticket.status !== 'open') {
        const firstAction = ticket.assigned_to ? new Date(ticket.updated_at) : updated
        const responseTime = firstAction.getTime() - created.getTime()
        totalResponseTime += responseTime
        responseCount++
        
        // SLA breach: > 4 hours for critical, > 8 hours for high, > 24 hours for others
        const slaHours = ticket.priority === 'critical' ? 4 : ticket.priority === 'high' ? 8 : 24
        if (responseTime > slaHours * 60 * 60 * 1000) {
          slaBreaches++
        }
      }
      
      // Resolution time
      if (ticket.status === 'resolved' || ticket.status === 'closed') {
        const resolutionTime = updated.getTime() - created.getTime()
        totalResolutionTime += resolutionTime
        resolutionCount++
      }
    })
    
    return {
      responseTime: responseCount > 0 ? Math.round(totalResponseTime / responseCount / (1000 * 60 * 60)) : 0, // hours
      resolutionTime: resolutionCount > 0 ? Math.round(totalResolutionTime / resolutionCount / (1000 * 60 * 60)) : 0, // hours
      slaBreaches,
      totalTickets: tickets.length
    }
  }

  const slaMetrics = getSLAMetrics()



  const getAssignedCount = () => {
    return tickets?.filter(ticket => ticket.assigned_to).length || 0
  }

  const getUnassignedCount = () => {
    return tickets?.filter(ticket => !ticket.assigned_to).length || 0
  }

  // Enhanced status change with workflow validation
  const handleStatusChange = async (ticketId: string, newStatus: TicketStatus) => {
    try {
      const ticket = tickets?.find(t => t.id === ticketId)
      if (!ticket) return

      // Check if status transition is valid
      const allowedTransitions = statusWorkflow[ticket.status as keyof typeof statusWorkflow] || []
      if (allowedTransitions.length > 0 && !allowedTransitions.includes(newStatus)) {
        alert(`Invalid status transition from ${ticket.status} to ${newStatus}`)
        return
      }

      // Add status history
      await supabase.from('ticket_status_history').insert({
        ticket_id: ticketId,
        status: newStatus,
        notes: `Status changed from ${ticket.status} to ${newStatus}`,
        changed_by: (await supabase.auth.getUser()).data.user?.id
      })

      // Update ticket status
      await updateTicket.mutateAsync({
        id: ticketId,
        updates: { 
          status: newStatus,
          completed_date: newStatus === 'resolved' ? new Date().toISOString() : null
        }
      })

      // Auto-assign if moving to 'assigned' status
      if (newStatus === 'assigned' && !ticket.assigned_to) {
        // Find available technician
        const availableUser = users?.find(u => u.role === 'technician')
        if (availableUser) {
          await updateTicket.mutateAsync({
            id: ticketId,
            updates: { assigned_to: availableUser.id }
          })
        }
      }
            } catch {
          // console.error('Failed to update ticket status:', error)
    }
  }



  // Edit ticket handler
  const handleEditTicket = (ticket: ServiceTicket) => {
    setEditingTicket(ticket)
    setEditFormData({
      title: ticket.title,
      description: ticket.description,
      priority: ticket.priority,
      ticket_type: ticket.ticket_type,
      estimated_hours: ticket.estimated_hours?.toString() || '',
      internal_notes: ticket.internal_notes || ''
    })
    setShowEditModal(true)
  }

  // Save edited ticket
  const handleSaveEdit = async () => {
    if (!editingTicket) return
    
    try {
      await updateTicket.mutateAsync({
        id: editingTicket.id,
        updates: {
          title: editFormData.title,
          description: editFormData.description,
          priority: editFormData.priority as any,
          ticket_type: editFormData.ticket_type as any,
          estimated_hours: editFormData.estimated_hours ? parseFloat(editFormData.estimated_hours) : null,
          internal_notes: editFormData.internal_notes || null
        }
      })
      
      setShowEditModal(false)
      setEditingTicket(null)
            } catch {
          // console.error('Failed to update ticket:', error)
    }
  }

  // Assignment management
  const handleAssignment = async (ticketId: string, userId: string | null) => {
    try {
      await updateTicket.mutateAsync({
        id: ticketId,
        updates: { 
          assigned_to: userId,
          status: userId ? 'assigned' : 'open'
        }
      })
            } catch {
          // console.error('Failed to assign ticket:', error)
    }
  }

  // Time tracking
  const startTimeTracking = (ticketId: string) => {
    setTimeTrackingData(prev => ({
      ...prev,
      [ticketId]: { startTime: new Date(), elapsed: 0 }
    }))
    setShowTimeTracking(ticketId)
  }

  const stopTimeTracking = async (ticketId: string) => {
    const tracking = timeTrackingData[ticketId]
    if (tracking?.startTime) {
      const elapsed = Date.now() - tracking.startTime.getTime()
      const hours = elapsed / (1000 * 60 * 60)
      
      // Update actual hours
      await updateTicket.mutateAsync({
        id: ticketId,
        updates: { 
          actual_hours: parseFloat((tracking.elapsed + hours).toFixed(2))
        }
      })
    }
    
    setTimeTrackingData(prev => ({
      ...prev,
      [ticketId]: { startTime: null, elapsed: 0 }
    }))
    setShowTimeTracking(null)
  }

  // Bulk operations
  const handleBulkStatusChange = async (newStatus: TicketStatus) => {
    try {
      for (const ticketId of selectedTickets) {
        await handleStatusChange(ticketId, newStatus)
      }
      setSelectedTickets(new Set())
      setShowBulkActions(false)
            } catch {
          // console.error('Failed to update bulk tickets:', error)
    }
  }

  const handleBulkAssignment = async (userId: string | null) => {
    try {
      for (const ticketId of selectedTickets) {
        await handleAssignment(ticketId, userId)
      }
      setSelectedTickets(new Set())
      setShowBulkActions(false)
            } catch {
          // console.error('Failed to assign bulk tickets:', error)
    }
  }

  const handleBulkDelete = async () => {
    if (confirm(`Are you sure you want to delete ${selectedTickets.size} tickets?`)) {
      try {
        for (const ticketId of selectedTickets) {
          await deleteTicket.mutateAsync(ticketId)
        }
        setSelectedTickets(new Set())
        setShowBulkActions(false)
              } catch {
          // console.error('Failed to delete bulk tickets:', error)
      }
    }
  }

  // Ticket selection
  const toggleTicketSelection = (ticketId: string) => {
    const newSelected = new Set(selectedTickets)
    if (newSelected.has(ticketId)) {
      newSelected.delete(ticketId)
    } else {
      newSelected.add(ticketId)
    }
    setSelectedTickets(newSelected)
    setShowBulkActions(newSelected.size > 0)
  }

  const selectAllTickets = () => {
    if (selectedTickets.size === filteredTickets.length) {
      setSelectedTickets(new Set())
      setShowBulkActions(false)
    } else {
      setSelectedTickets(new Set(filteredTickets.map(t => t.id)))
      setShowBulkActions(true)
    }
  }

  // Enhanced delete with confirmation
  const handleDeleteTicket = async (ticketId: string) => {
    if (confirm('Are you sure you want to delete this ticket? This action cannot be undone.')) {
      try {
        await deleteTicket.mutateAsync(ticketId)
              } catch {
          // console.error('Failed to delete ticket:', error)
      }
    }
  }

  // Loading state
  if (ticketsLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="h-8 w-48 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
          <div className="h-10 w-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
          ))}
        </div>
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-20 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Service Tickets</h2>
          <p className="text-gray-600 dark:text-gray-400">
            Manage maintenance requests and service workflows
          </p>
        </div>
        {onAddTicket && (
          <Button onClick={onAddTicket} className="bg-orange-600 hover:bg-orange-700 text-white">
            <Plus className="w-4 h-4 mr-2" />
            New Ticket
          </Button>
        )}
      </div>

      {/* Enhanced Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Tickets</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mt-1">{tickets?.length || 0}</p>
            </div>
            <div className="w-12 h-12 bg-gray-50 dark:bg-gray-700 rounded-xl flex items-center justify-center">
              <FileText className="w-6 h-6 text-gray-500" />
            </div>
          </div>
          <div className="flex items-center mt-4">
            <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
            <span className="text-sm font-medium text-green-600 dark:text-green-400">
              Active service requests
            </span>
          </div>
        </Card>

        <Card className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Open Tickets</p>
              <p className="text-2xl font-semibold text-orange-600 mt-1">{getStatusCount('open')}</p>
            </div>
            <div className="w-12 h-12 bg-orange-50 dark:bg-orange-900/20 rounded-xl flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-orange-500" />
            </div>
          </div>
          <div className="flex items-center mt-4">
            <TrendingDown className="w-4 h-4 text-red-500 mr-1" />
            <span className="text-sm font-medium text-red-600 dark:text-red-400">
              {getStatusCount('critical')} critical
            </span>
          </div>
        </Card>

        <Card className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Assigned</p>
              <p className="text-2xl font-semibold text-blue-600 mt-1">{getAssignedCount()}</p>
            </div>
            <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/20 rounded-xl flex items-center justify-center">
              <Users className="w-6 h-6 text-blue-500" />
            </div>
          </div>
          <div className="flex items-center mt-4">
            <UserX className="w-4 h-4 text-gray-500 mr-1" />
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
              {getUnassignedCount()} unassigned
            </span>
          </div>
        </Card>

        <Card className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Resolved</p>
              <p className="text-2xl font-semibold text-green-600 mt-1">{getStatusCount('resolved')}</p>
            </div>
            <div className="w-12 h-12 bg-green-50 dark:bg-green-900/20 rounded-xl flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-green-500" />
            </div>
          </div>
          <div className="flex items-center mt-4">
            <CheckCircle2 className="w-4 h-4 text-green-500 mr-1" />
            <span className="text-sm font-medium text-green-600 dark:text-green-400">
              {getStatusCount('closed')} closed
            </span>
          </div>
        </Card>

        {/* SLA Performance Metrics - Commented out for cleaner layout */}
        {/* <Card className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Avg Response Time</p>
              <p className="text-2xl font-semibold text-purple-600 mt-1">{slaMetrics.responseTime}h</p>
            </div>
            <div className="w-12 h-12 bg-purple-50 dark:bg-purple-900/20 rounded-xl flex items-center justify-center">
              <Clock className="w-6 h-6 text-purple-500" />
            </div>
          </div>
          <div className="flex items-center mt-4">
            <Zap className="w-4 h-4 text-purple-500 mr-1" />
            <span className="text-sm font-medium text-purple-600 dark:text-purple-400">
              Target: 4-24h
            </span>
          </div>
        </Card> */}

        <Card className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Avg Resolution</p>
              <p className="text-2xl font-semibold text-indigo-600 mt-1">{slaMetrics.resolutionTime}h</p>
            </div>
            <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-indigo-500" />
            </div>
          </div>
          <div className="flex items-center mt-4">
            <TrendingUp className="w-4 h-4 text-indigo-500 mr-1" />
            <span className="text-sm font-medium text-indigo-600 dark:text-indigo-400">
              {slaMetrics.totalTickets} total
            </span>
          </div>
        </Card>

        <Card className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">SLA Breaches</p>
              <p className="text-2xl font-semibold text-red-600 mt-1">{slaMetrics.slaBreaches}</p>
            </div>
            <div className="w-12 h-12 bg-red-50 dark:bg-red-900/20 rounded-xl flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-red-500" />
            </div>
          </div>
          <div className="flex items-center mt-4">
            <AlertTriangle className="w-4 h-4 text-red-500 mr-1" />
            <span className="text-sm font-medium text-red-600 dark:text-red-400">
              {slaMetrics.slaBreaches > 0 ? 'Needs attention' : 'All good'}
            </span>
          </div>
        </Card>
      </div>

      {/* Enhanced Filters */}
      <Card className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search tickets, customers, or ticket numbers..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600"
                />
              </div>
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
            >
              <option value="all">All Statuses</option>
              <option value="open">Open</option>
              <option value="assigned">Assigned</option>
              <option value="in_progress">In Progress</option>
              <option value="waiting_customer">Waiting Customer</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>

            {/* Priority Filter */}
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
            >
              <option value="all">All Priorities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
              <option value="emergency">Emergency</option>
            </select>

            {/* Assignment Filter */}
            <select
              value={assignedFilter}
              onChange={(e) => setAssignedFilter(e.target.value)}
              className="px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
            >
              <option value="all">All Assignments</option>
              <option value="unassigned">Unassigned</option>
              {users?.map(user => (
                <option key={user.id} value={user.id}>
                  {user.first_name} {user.last_name}
                </option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Bulk Actions */}
      {showBulkActions && (
        <Card className="bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-700">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <span className="text-sm font-medium text-orange-800 dark:text-orange-200">
                  {selectedTickets.size} tickets selected
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedTickets(new Set())}
                  className="text-orange-600 border-orange-300 hover:bg-orange-100"
                >
                  Clear Selection
                </Button>
              </div>
              <div className="flex items-center space-x-2">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm">
                      Change Status
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={() => handleBulkStatusChange('open')}>
                      Mark as Open
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleBulkStatusChange('assigned')}>
                      Mark as Assigned
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleBulkStatusChange('in_progress')}>
                      Mark as In Progress
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleBulkStatusChange('resolved')}>
                      Mark as Resolved
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleBulkStatusChange('closed')}>
                      Mark as Closed
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm">
                      Assign To
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={() => handleBulkAssignment(null)}>
                      Unassign All
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    {users?.map(user => (
                      <DropdownMenuItem 
                        key={user.id} 
                        onClick={() => handleBulkAssignment(user.id)}
                      >
                        {user.first_name} {user.last_name}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>

                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleBulkDelete}
                >
                  Delete Selected
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tickets List */}
      <div className="space-y-4">
        {/* Header Row */}
        <div className="flex items-center space-x-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <input
            type="checkbox"
            checked={selectedTickets.size === filteredTickets.length && filteredTickets.length > 0}
            onChange={selectAllTickets}
            className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
          />
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Select All</span>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {filteredTickets.length} tickets
          </span>
        </div>

        {filteredTickets.map((ticket) => (
          <Card key={ticket.id} className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                {/* Left side - Ticket info */}
                <div className="flex-1 space-y-3">
                  {/* Header row */}
                  <div className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={selectedTickets.has(ticket.id)}
                      onChange={() => toggleTicketSelection(ticket.id)}
                      className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                    />
                    
                    <div className="flex items-center space-x-2">
                      <Badge className={priorityColors[ticket.priority as keyof typeof priorityColors]}>
                        {ticket.priority}
                      </Badge>
                      <Badge className={statusColors[ticket.status as keyof typeof statusColors]}>
                        {ticket.status.replace('_', ' ')}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {ticket.ticket_type}
                      </Badge>
                    </div>
                  </div>

                  {/* Title and description */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                      {ticket.title}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      {ticket.description}
                    </p>
                  </div>

                  {/* Customer and system info */}
                  <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
                    <span className="flex items-center">
                      <User className="w-4 h-4 mr-1" />
                      {ticket.customers?.first_name} {ticket.customers?.last_name}
                    </span>
                    {ticket.solar_system_id && (
                      <span className="flex items-center">
                        <Zap className="w-4 h-4 mr-1" />
                        System #{ticket.solar_system_id.slice(0, 8)}
                      </span>
                    )}
                    <span className="flex items-center">
                      <Calendar className="w-4 h-4 mr-1" />
                      {new Date(ticket.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  {/* Time tracking and hours */}
                  <div className="flex items-center space-x-4 text-sm">
                    {ticket.estimated_hours && (
                      <span className="text-gray-600 dark:text-gray-400">
                        Est: {ticket.estimated_hours}h
                      </span>
                    )}
                    {ticket.actual_hours && (
                      <span className="text-green-600 dark:text-green-400">
                        Actual: {ticket.actual_hours}h
                      </span>
                    )}
                  </div>
                </div>

                {/* Right side - Actions */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-2 ml-4">
                  {/* Time tracking */}
                  {ticket.status === 'in_progress' && (
                                      <Button
                    variant="outline"
                    size="sm"
                    onClick={() => showTimeTracking === ticket.id ? 
                      stopTimeTracking(ticket.id) : 
                      startTimeTracking(ticket.id)
                    }
                    className="text-blue-600 border-blue-300 hover:bg-blue-50 min-h-[44px] px-4 py-2"
                  >
                      {showTimeTracking === ticket.id ? (
                        <>
                          <Square className="w-4 h-4 mr-1" />
                          Stop
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4 mr-1" />
                          Start
                        </>
                      )}
                    </Button>
                  )}

                  {/* Status change dropdown */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm">
                        <ArrowRight className="w-4 h-4 mr-1" />
                        Status
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      {statusWorkflow[ticket.status as keyof typeof statusWorkflow]?.map(status => (
                        <DropdownMenuItem 
                          key={status} 
                          onClick={() => handleStatusChange(ticket.id, status)}
                        >
                          {status.replace('_', ' ')}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>

                  {/* Assignment dropdown */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm">
                        <Users className="w-4 h-4 mr-1" />
                        {ticket.assigned_to ? 'Assigned' : 'Assign'}
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem onClick={() => handleAssignment(ticket.id, null)}>
                        Unassign
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      {users?.map(user => (
                        <DropdownMenuItem 
                          key={user.id} 
                          onClick={() => handleAssignment(ticket.id, user.id)}
                        >
                          {user.first_name} {user.last_name}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>

                  {/* More actions */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem onClick={() => handleEditTicket(ticket)}>
                        <Edit className="w-4 h-4 mr-2" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleDeleteTicket(ticket.id)}>
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {filteredTickets.length === 0 && (
          <Card className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
            <CardContent className="p-12 text-center">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                No tickets found
              </h3>
              <p className="text-gray-500 dark:text-gray-400">
                {searchTerm || statusFilter !== 'all' || priorityFilter !== 'all' || assignedFilter !== 'all'
                  ? 'Try adjusting your filters or search terms'
                  : 'Get started by creating your first service ticket'
                }
              </p>
            </CardContent>
          </Card>
        )}

        {/* Edit Ticket Modal */}
        {showEditModal && editingTicket && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto mx-4">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                  Edit Ticket #{editingTicket.ticket_number}
                </h3>
              </div>
              
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Title
                  </label>
                  <input
                    type="text"
                    value={editFormData.title}
                    onChange={(e) => setEditFormData(prev => ({ ...prev, title: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Description
                  </label>
                  <textarea
                    value={editFormData.description}
                    onChange={(e) => setEditFormData(prev => ({ ...prev, description: e.target.value }))}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  />
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Priority
                    </label>
                    <select
                      value={editFormData.priority}
                      onChange={(e) => setEditFormData(prev => ({ ...prev, priority: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="critical">Critical</option>
                      <option value="emergency">Emergency</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Type
                    </label>
                    <select
                      value={editFormData.ticket_type}
                      onChange={(e) => setEditFormData(prev => ({ ...prev, ticket_type: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                    >
                      <option value="maintenance">Maintenance</option>
                      <option value="repair">Repair</option>
                      <option value="emergency">Emergency</option>
                      <option value="upgrade">Upgrade</option>
                      <option value="consultation">Consultation</option>
                    </select>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Estimated Hours
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={editFormData.estimated_hours}
                    onChange={(e) => setEditFormData(prev => ({ ...prev, estimated_hours: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                    placeholder="0.0"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Internal Notes
                  </label>
                  <textarea
                    value={editFormData.internal_notes}
                    onChange={(e) => setEditFormData(prev => ({ ...prev, internal_notes: e.target.value }))}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                    placeholder="Staff-only notes..."
                  />
                </div>
              </div>
              
              <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end space-x-3">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowEditModal(false)
                    setEditingTicket(null)
                  }}
                  className="bg-white border-gray-300 text-gray-700 hover:bg-gray-600 hover:border-gray-500 hover:text-white dark:bg-gray-800 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600 dark:hover:border-gray-500 dark:hover:text-white transition-all duration-200"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSaveEdit}
                  className="bg-white border-orange-300 text-orange-700 hover:bg-orange-600 hover:border-orange-500 hover:text-white dark:bg-gray-800 dark:border-blue-600 dark:text-blue-400 dark:hover:bg-blue-700 dark:hover:border-blue-600 dark:hover:text-white transition-all duration-200"
                >
                  Save Changes
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
