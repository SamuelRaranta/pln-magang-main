import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { 
  MessageSquare, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Send,
  Filter,
  Users,
  MessageCircle,
  Calendar,
  User
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';

const replySchema = z.object({
  reply: z.string().min(1, "Reply cannot be empty").max(1000, "Reply too long"),
});

interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: string;
}

interface HelpMessage {
  id: string;
  user_id: string;
  subject: string;
  message: string;
  priority: string;
  status: string;
  created_at: string;
  updated_at: string;
}

interface HelpMessageReply {
  id: string;
  help_message_id: string;
  user_id: string;
  message: string;
  is_admin_reply: boolean;
  created_at: string;
}

interface HelpMessageWithReplies extends HelpMessage {
  user_profile: Profile;
  replies: (HelpMessageReply & { user_profile: Profile })[];
}

export function HelpAdmin() {
  const { profile } = useAuth();
  const { toast } = useToast();
  const [messages, setMessages] = useState<HelpMessageWithReplies[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);

  const form = useForm<z.infer<typeof replySchema>>({
    resolver: zodResolver(replySchema),
    defaultValues: {
      reply: "",
    },
  });

  // Statistics
  const stats = {
    total: messages.length,
    open: messages.filter(m => m.status === 'OPEN').length,
    inProgress: messages.filter(m => m.status === 'IN_PROGRESS').length,
    resolved: messages.filter(m => m.status === 'CLOSED').length,
  };

  const fetchMessages = async () => {
    try {
      setLoading(true);
      
      let query = supabase
        .from('help_messages')
        .select('*');

      if (statusFilter !== 'all') {
        query = query.eq('status', statusFilter);
      }

      if (priorityFilter !== 'all') {
        query = query.eq('priority', priorityFilter);
      }

      const { data: messagesData, error: messagesError } = await query
        .order('created_at', { ascending: false });

      if (messagesError) throw messagesError;

      if (!messagesData) {
        setMessages([]);
        return;
      }

      // Get user profiles for messages
      const userIds = [...new Set(messagesData.map(m => m.user_id))];
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('id, full_name, email, role')
        .in('id', userIds);

      if (profilesError) throw profilesError;

      // Fetch replies for each message
      const messagesWithReplies = await Promise.all(
        messagesData.map(async (message) => {
          const { data: repliesData, error: repliesError } = await supabase
            .from('help_message_replies')
            .select('*')
            .eq('help_message_id', message.id)
            .order('created_at', { ascending: true });

          if (repliesError) throw repliesError;

          // Get user profiles for replies if there are any
          let replyProfiles: any[] = [];
          if (repliesData && repliesData.length > 0) {
            const replyUserIds = [...new Set(repliesData.map(r => r.user_id))];
            const { data: replyProfilesData, error: replyProfilesError } = await supabase
              .from('profiles')
              .select('id, full_name, email, role')
              .in('id', replyUserIds);

            if (replyProfilesError) throw replyProfilesError;
            replyProfiles = replyProfilesData || [];
          }

          return {
            ...message,
            user_profile: profiles?.find(p => p.id === message.user_id)!,
            replies: (repliesData || []).map(reply => ({
              ...reply,
              user_profile: replyProfiles.find(p => p.id === reply.user_id)!,
            })),
          };
        })
      );

      setMessages(messagesWithReplies);
    } catch (error) {
      console.error('Error fetching messages:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to fetch help messages.",
      });
    } finally {
      setLoading(false);
    }
  };

  const onReply = async (data: z.infer<typeof replySchema>) => {
    if (!replyingTo) return;
    
    try {
      const { error } = await supabase
        .from('help_message_replies')
        .insert({
          help_message_id: replyingTo,
          user_id: profile?.id!,
          message: data.reply,
          is_admin_reply: true,
        });

      if (error) throw error;

      // Update message status to in_progress if it was open
      const message = messages.find(m => m.id === replyingTo);
      if (message?.status === 'OPEN') {
        await updateStatus(replyingTo, 'IN_PROGRESS');
      }

      toast({
        title: "Success",
        description: "Reply sent successfully.",
      });

      form.reset();
      setReplyingTo(null);
      fetchMessages();
    } catch (error) {
      console.error('Error sending reply:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to send reply.",
      });
    }
  };

  const updateStatus = async (messageId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('help_messages')
        .update({ status: newStatus })
        .eq('id', messageId);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Message status updated.",
      });

      fetchMessages();
    } catch (error) {
      console.error('Error updating status:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update message status.",
      });
    }
  };

  useEffect(() => {
    if (profile?.role === 'ADMIN') {
      fetchMessages();
    }
  }, [profile, statusFilter, priorityFilter]);

  useEffect(() => {
    if (profile?.role !== 'ADMIN') return;

    const channel = supabase
      .channel('help_messages_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'help_messages' },
        () => fetchMessages()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'help_message_replies' },
        () => fetchMessages()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [profile]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'OPEN': return <AlertCircle className="h-4 w-4" />;
      case 'IN_PROGRESS': return <Clock className="h-4 w-4" />;
      case 'CLOSED': return <CheckCircle className="h-4 w-4" />;
      default: return <XCircle className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'OPEN': return 'destructive';
      case 'IN_PROGRESS': return 'default';
      case 'CLOSED': return 'secondary';
      default: return 'outline';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'HIGH': return 'destructive';
      case 'MEDIUM': return 'default';
      case 'LOW': return 'secondary';
      default: return 'outline';
    }
  };

  if (profile?.role !== 'ADMIN') {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center">
              <XCircle className="h-12 w-12 mx-auto text-destructive mb-4" />
              <h3 className="text-lg font-semibold mb-2">Access Denied</h3>
              <p className="text-muted-foreground">You need administrator privileges to access this page.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Help Center Administration</h1>
          <p className="text-muted-foreground">Manage and respond to user support requests</p>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <MessageCircle className="h-4 w-4 text-primary" />
              <div>
                <p className="text-sm font-medium">Total Messages</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <AlertCircle className="h-4 w-4 text-destructive" />
              <div>
                <p className="text-sm font-medium">Open</p>
                <p className="text-2xl font-bold">{stats.open}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4 text-amber-500" />
              <div>
                <p className="text-sm font-medium">In Progress</p>
                <p className="text-2xl font-bold">{stats.inProgress}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <div>
                <p className="text-sm font-medium">Resolved</p>
                <p className="text-2xl font-bold">{stats.resolved}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center space-x-4">
            <Filter className="h-4 w-4" />
            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium">Status:</label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="OPEN">Open</SelectItem>
                  <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                  <SelectItem value="CLOSED">Closed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium">Priority:</label>
              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priorities</SelectItem>
                  <SelectItem value="HIGH">High</SelectItem>
                  <SelectItem value="MEDIUM">Medium</SelectItem>
                  <SelectItem value="LOW">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Messages */}
      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">Loading messages...</p>
          </div>
        ) : messages.length === 0 ? (
          <Card>
            <CardContent className="py-8">
              <div className="text-center">
                <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No help messages found.</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          messages.map((message) => (
            <Card key={message.id} className="overflow-hidden">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback>
                          {message.user_profile.full_name.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{message.user_profile.full_name}</p>
                        <p className="text-xs text-muted-foreground">{message.user_profile.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">
                        {format(new Date(message.created_at), 'MMM dd, yyyy - HH:mm')}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant={getPriorityColor(message.priority)}>
                      {message.priority}
                    </Badge>
                    <Badge variant={getStatusColor(message.status)}>
                      {getStatusIcon(message.status)}
                      {message.status.replace('_', ' ')}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">{message.subject}</h3>
                  <p className="text-muted-foreground whitespace-pre-wrap">{message.message}</p>
                </div>

                <div className="flex items-center space-x-2">
                  <label className="text-sm font-medium">Status:</label>
                  <Select
                    value={message.status}
                    onValueChange={(value) => updateStatus(message.id, value)}
                  >
                    <SelectTrigger className="w-[140px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="OPEN">Open</SelectItem>
                      <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                      <SelectItem value="CLOSED">Closed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Replies */}
                {message.replies.length > 0 && (
                  <div className="space-y-3">
                    <Separator />
                    <h4 className="font-medium">Conversation History</h4>
                    {message.replies.map((reply) => (
                      <div key={reply.id} className="flex space-x-3 p-3 bg-muted/50 rounded-lg">
                        <Avatar className="h-8 w-8 mt-1">
                          <AvatarFallback>
                            {reply.user_profile.full_name.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center space-x-2">
                            <span className="font-medium text-sm">
                              {reply.user_profile.full_name}
                            </span>
                            {reply.is_admin_reply && (
                              <Badge variant="secondary" className="text-xs">Admin</Badge>
                            )}
                            <span className="text-xs text-muted-foreground">
                              {format(new Date(reply.created_at), 'MMM dd, HH:mm')}
                            </span>
                          </div>
                          <p className="text-sm whitespace-pre-wrap">{reply.message}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Reply Form */}
                {replyingTo === message.id ? (
                  <div className="space-y-3">
                    <Separator />
                    <Form {...form}>
                      <form onSubmit={form.handleSubmit(onReply)} className="space-y-3">
                        <FormField
                          control={form.control}
                          name="reply"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Admin Reply</FormLabel>
                              <FormControl>
                                <Textarea
                                  {...field}
                                  placeholder="Type your reply here..."
                                  rows={4}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <div className="flex space-x-2">
                          <Button type="submit" size="sm">
                            <Send className="h-4 w-4 mr-2" />
                            Send Reply
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setReplyingTo(null);
                              form.reset();
                            }}
                          >
                            Cancel
                          </Button>
                        </div>
                      </form>
                    </Form>
                  </div>
                ) : (
                  <div className="pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setReplyingTo(message.id)}
                      disabled={message.status === 'CLOSED'}
                    >
                      <MessageSquare className="h-4 w-4 mr-2" />
                      Reply
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}