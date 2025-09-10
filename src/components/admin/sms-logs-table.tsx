
'use client';

import { useCollection } from 'react-firebase-hooks/firestore';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableCaption } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';
import type { DocumentData } from 'firebase/firestore';
import type { SmsLog } from '@/services/sms-log-service';
import { format } from 'date-fns';

const StatusBadge = ({ status }: { status: string }) => {
  switch (status) {
    case 'sent':
    case 'delivered':
      return <Badge variant="secondary"><CheckCircle2 className="text-green-500 mr-2" /> {status}</Badge>;
    case 'failed':
      return <Badge variant="destructive"><AlertTriangle className="mr-2" /> {status}</Badge>;
    case 'queued':
      return <Badge variant="outline"><Loader2 className="animate-spin mr-2" /> {status}</Badge>;
    default:
      return <Badge>{status}</Badge>;
  }
};


const LogRow = ({ log }: { log: DocumentData }) => {
  const data = log.data() as SmsLog;

  return (
    <TableRow>
      <TableCell className="font-medium">{data.to}</TableCell>
      <TableCell>{data.language.toUpperCase()}</TableCell>
      <TableCell className="hidden md:table-cell max-w-sm truncate">{data.body}</TableCell>
      <TableCell>
        <StatusBadge status={data.status} />
      </TableCell>
      <TableCell className="text-right">
        {data.sent_at ? format(data.sent_at.toDate(), 'PPpp') : 'N/A'}
      </TableCell>
    </TableRow>
  );
};

export function SmsLogsTable() {
  const [value, loading, error] = useCollection(
    query(collection(db, 'sms_logs'), orderBy('sent_at', 'desc'), limit(20))
  );

  if (loading) {
    return (
      <div className="space-y-2">
        {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-destructive flex items-center gap-2">
        <AlertCircle />
        <p>Error loading SMS logs: {error.message}</p>
      </div>
    );
  }

  if (!value || value.docs.length === 0) {
    return <p className="text-center text-muted-foreground">No SMS logs found yet.</p>;
  }

  return (
    <div className="border rounded-lg">
      <Table>
        <TableCaption>Showing the last 20 SMS logs.</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Recipient</TableHead>
            <TableHead>Language</TableHead>
            <TableHead className="hidden md:table-cell">Message Body</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Timestamp</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {value.docs.map((doc) => (
            <LogRow key={doc.id} log={doc} />
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
