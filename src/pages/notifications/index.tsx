import { useNotifications, useMarkNotificationRead } from '@/hooks/use-notifications'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Bell, Check } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import { Link } from 'react-router-dom'

export default function NotificationsPage() {
  const { data, isLoading } = useNotifications()
  const markRead = useMarkNotificationRead()

  if (isLoading) return <div className="space-y-4">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-16" />)}</div>

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold">Notifications</h1>
      {data?.data && data.data.length > 0 ? (
        <div className="space-y-3">
          {data.data.map((n) => (
            <Card key={n._id} className={n.read ? 'opacity-60' : ''}>
              <CardContent className="flex items-center gap-4 py-4">
                <Bell className="h-5 w-5 text-muted-foreground shrink-0" />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-sm">{n.title}</p>
                    {!n.read && <Badge className="h-2 w-2 rounded-full p-0" />}
                  </div>
                  <p className="text-sm text-muted-foreground">{n.message}</p>
                  <p className="text-xs text-muted-foreground mt-1">{formatDate(n.createdAt)}</p>
                </div>
                <div className="flex gap-2">
                  {n.actionUrl && <Link to={n.actionUrl}><Button variant="outline" size="sm">View</Button></Link>}
                  {!n.read && (
                    <Button variant="ghost" size="icon" onClick={() => markRead.mutate(n._id)}>
                      <Check className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-12 text-center">
          <Bell className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-muted-foreground">No notifications</p>
        </Card>
      )}
    </div>
  )
}
