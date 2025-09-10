
'use client';

import { ShieldCheck } from 'lucide-react';
import { CronActions } from '@/components/admin/cron-actions';
import { SmsLogsTable } from '@/components/admin/sms-logs-table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

export default function AdminPage() {

  return (
    <div className="flex flex-col min-h-screen bg-muted/40">
       <header className="bg-primary shadow-md">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
            <div className="flex items-center gap-2">
                <ShieldCheck className="h-8 w-8 text-primary-foreground" />
                <h1 className="text-2xl font-bold text-primary-foreground hidden sm:block">
                    Admin Dashboard
                </h1>
            </div>
            <Button asChild variant="outline" className="text-primary-foreground border-primary-foreground/50 hover:bg-primary/80">
                <Link href="/">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Home
                </Link>
            </Button>
        </div>
      </header>
      <main className="flex-1 p-4 md:p-8">
        <div className="container mx-auto">
            <div className="grid grid-cols-1 gap-8">
                <Card>
                    <CardHeader>
                        <CardTitle>Manual System Triggers</CardTitle>
                        <CardDescription>
                            Manually run the different stages of the alert pipeline. Use for testing or to force an update.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <CronActions />
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Live SMS Delivery Logs</CardTitle>
                        <CardDescription>
                            A real-time view of the latest SMS messages being sent by the system.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <SmsLogsTable />
                    </CardContent>
                </Card>
            </div>
        </div>
      </main>
    </div>
  );
}
