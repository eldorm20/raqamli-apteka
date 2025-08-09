import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { 
  MessageSquare, 
  Send, 
  Plus, 
  Reply, 
  User, 
  Building,
  AlertCircle,
  CheckCircle,
  Clock
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { apiRequest } from '@/lib/queryClient';

interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  pharmacyId?: string;
  orderId?: string;
  subject?: string;
  content: string;
  isRead: boolean;
  messageType: 'general' | 'order_inquiry' | 'support' | 'complaint';
  createdAt: string;
  sender?: {
    firstName: string;
    lastName: string;
    role: string;
  };
  receiver?: {
    firstName: string;
    lastName: string;
    role: string;
  };
}

const MESSAGE_TYPES = [
  { value: 'general', label: 'General Inquiry', icon: MessageSquare },
  { value: 'order_inquiry', label: 'Order Question', icon: AlertCircle },
  { value: 'support', label: 'Technical Support', icon: CheckCircle },
  { value: 'complaint', label: 'Complaint', icon: AlertCircle }
];

export function MessageCenter() {
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [isComposing, setIsComposing] = useState(false);
  const [newMessage, setNewMessage] = useState({
    receiverId: '',
    pharmacyId: '',
    subject: '',
    content: '',
    messageType: 'general'
  });

  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: messages = [] } = useQuery({
    queryKey: ['/api/messages'],
    enabled: !!user
  });

  const { data: pharmacies = [] } = useQuery({
    queryKey: ['/api/pharmacies']
  });

  const sendMessageMutation = useMutation({
    mutationFn: (messageData: any) => apiRequest('/api/messages', {
      method: 'POST',
      body: JSON.stringify(messageData)
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/messages'] });
      setIsComposing(false);
      setNewMessage({
        receiverId: '',
        pharmacyId: '',
        subject: '',
        content: '',
        messageType: 'general'
      });
      toast({
        title: "Message sent",
        description: "Your message has been sent successfully."
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive"
      });
    }
  });

  const markAsReadMutation = useMutation({
    mutationFn: (messageId: string) => apiRequest(`/api/messages/${messageId}/read`, {
      method: 'PATCH'
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/messages'] });
    }
  });

  const handleSendMessage = () => {
    if (!newMessage.content.trim()) return;
    
    sendMessageMutation.mutate({
      ...newMessage,
      senderId: user?.id
    });
  };

  const handleMessageSelect = (message: Message) => {
    setSelectedMessage(message);
    if (!message.isRead && message.receiverId === user?.id) {
      markAsReadMutation.mutate(message.id);
    }
  };

  const getMessageTypeInfo = (type: string) => {
    return MESSAGE_TYPES.find(t => t.value === type) || MESSAGE_TYPES[0];
  };

  const getMessageStatus = (message: Message) => {
    if (!message.isRead && message.receiverId === user?.id) {
      return { color: 'bg-blue-500', label: 'New' };
    }
    if (message.senderId === user?.id) {
      return { color: 'bg-green-500', label: 'Sent' };
    }
    return { color: 'bg-gray-500', label: 'Read' };
  };

  const unreadCount = messages.filter((msg: Message) => 
    !msg.isRead && msg.receiverId === user?.id
  ).length;

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gradient">Message Center</h1>
          <p className="text-gray-600">Communicate with pharmacy owners and customers</p>
        </div>
        <div className="flex items-center gap-4">
          {unreadCount > 0 && (
            <Badge className="bg-blue-100 text-blue-700">
              {unreadCount} unread
            </Badge>
          )}
          <Dialog open={isComposing} onOpenChange={setIsComposing}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Plus className="h-4 w-4 mr-2" />
                New Message
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Compose Message</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="pharmacy">Pharmacy</Label>
                  <Select 
                    value={newMessage.pharmacyId} 
                    onValueChange={(value) => setNewMessage({...newMessage, pharmacyId: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select pharmacy" />
                    </SelectTrigger>
                    <SelectContent>
                      {pharmacies.map((pharmacy: any) => (
                        <SelectItem key={pharmacy.id} value={pharmacy.id}>
                          {pharmacy.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="messageType">Message Type</Label>
                  <Select 
                    value={newMessage.messageType} 
                    onValueChange={(value) => setNewMessage({...newMessage, messageType: value})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {MESSAGE_TYPES.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="subject">Subject</Label>
                  <Input
                    placeholder="Message subject"
                    value={newMessage.subject}
                    onChange={(e) => setNewMessage({...newMessage, subject: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="content">Message</Label>
                  <Textarea
                    placeholder="Type your message here..."
                    rows={4}
                    value={newMessage.content}
                    onChange={(e) => setNewMessage({...newMessage, content: e.target.value})}
                  />
                </div>

                <div className="flex gap-2">
                  <Button 
                    onClick={handleSendMessage}
                    disabled={sendMessageMutation.isPending || !newMessage.content.trim()}
                    className="flex-1"
                  >
                    <Send className="h-4 w-4 mr-2" />
                    {sendMessageMutation.isPending ? 'Sending...' : 'Send Message'}
                  </Button>
                  <Button variant="outline" onClick={() => setIsComposing(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Messages List */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-blue-600" />
                Messages
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="max-h-96 overflow-y-auto">
                {messages.length === 0 ? (
                  <div className="p-6 text-center text-gray-500">
                    <MessageSquare className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                    No messages yet
                  </div>
                ) : (
                  <div className="space-y-1">
                    {messages.map((message: Message) => {
                      const typeInfo = getMessageTypeInfo(message.messageType);
                      const status = getMessageStatus(message);
                      const TypeIcon = typeInfo.icon;

                      return (
                        <motion.div
                          key={message.id}
                          whileHover={{ backgroundColor: '#f8fafc' }}
                          className={`p-4 cursor-pointer border-b ${
                            selectedMessage?.id === message.id ? 'bg-blue-50 border-blue-200' : 'hover:bg-gray-50'
                          }`}
                          onClick={() => handleMessageSelect(message)}
                        >
                          <div className="flex items-start gap-3">
                            <div className="p-2 rounded-full bg-white shadow-sm">
                              <TypeIcon className="h-4 w-4 text-blue-600" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <div className={`w-2 h-2 rounded-full ${status.color}`}></div>
                                <span className="text-sm font-medium text-gray-900 truncate">
                                  {message.sender?.firstName} {message.sender?.lastName}
                                </span>
                              </div>
                              <div className="text-sm text-gray-600 truncate">
                                {message.subject || 'No subject'}
                              </div>
                              <div className="text-xs text-gray-500 mt-1">
                                {formatDistanceToNow(new Date(message.createdAt), { addSuffix: true })}
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Message Content */}
        <div className="lg:col-span-2">
          <Card className="h-full">
            {selectedMessage ? (
              <>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        {(() => {
                          const typeInfo = getMessageTypeInfo(selectedMessage.messageType);
                          const TypeIcon = typeInfo.icon;
                          return <TypeIcon className="h-5 w-5 text-blue-600" />;
                        })()}
                        {selectedMessage.subject || 'No subject'}
                      </CardTitle>
                      <CardDescription className="mt-1">
                        From: {selectedMessage.sender?.firstName} {selectedMessage.sender?.lastName}
                        <Badge variant="secondary" className="ml-2 capitalize">
                          {selectedMessage.sender?.role?.replace('_', ' ')}
                        </Badge>
                      </CardDescription>
                    </div>
                    <Badge variant="outline" className="capitalize">
                      {getMessageTypeInfo(selectedMessage.messageType).label}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-700 whitespace-pre-wrap">
                        {selectedMessage.content}
                      </p>
                    </div>
                    <div className="text-xs text-gray-500">
                      <Clock className="h-3 w-3 inline mr-1" />
                      {formatDistanceToNow(new Date(selectedMessage.createdAt), { addSuffix: true })}
                    </div>
                    
                    {selectedMessage.senderId !== user?.id && (
                      <div className="pt-4 border-t">
                        <Button variant="outline" className="w-full">
                          <Reply className="h-4 w-4 mr-2" />
                          Reply to Message
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </>
            ) : (
              <CardContent className="flex items-center justify-center h-full">
                <div className="text-center text-gray-500">
                  <MessageSquare className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No message selected</h3>
                  <p className="text-gray-500">
                    Choose a message from the list to view its content
                  </p>
                </div>
              </CardContent>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}