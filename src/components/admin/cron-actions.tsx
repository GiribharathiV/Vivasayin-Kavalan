
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Loader2, PlayCircle, AlertTriangle } from 'lucide-react';

type CronJob = 'generate' | 'process' | 'send';

export function CronActions() {
  const [loading, setLoading] = useState<CronJob | null>(null);
  const { toast } = useToast();

  const handleRunCron = async (job: CronJob) => {
    setLoading(job);
    let endpoint = '';
    let defaultSuccessMessage = '';

    switch (job) {
      case 'generate':
        endpoint = '/api/cron';
        defaultSuccessMessage = 'Started generating raw weather advisories for all districts.';
        break;
      case 'process':
        endpoint = '/api/cron/process';
        defaultSuccessMessage = 'Started processing pending raw advisories.';
        break;
      case 'send':
        endpoint = '/api/cron/send-sms';
        defaultSuccessMessage = 'Started sending SMS alerts for all ready advisories.';
        break;
    }

    try {
      const response = await fetch(endpoint);
      
      // The response is not OK, meaning we have an HTTP error (4xx or 5xx)
      if (!response.ok) {
        let errorMsg = `Request failed with status ${response.status}`;
        try {
          // Try to parse a specific error message from the API's JSON response
          const errorData = await response.json();
          errorMsg = errorData.error || errorMsg;
        } catch (e) {
          // If the response isn't JSON, use the status text.
                  errorMsg = response.statusText || errorMsg;
        }
        throw new Error(errorMsg);
      }
      
      // The response is OK, handle the success case
      const data = await response.json();
      toast({
        title: 'Success!',
        description: data.message || defaultSuccessMessage,
      });

    } catch (error: any) {
      console.error(`Failed to run '${job}' cron job:`, error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.message || `Failed to start the ${job} process.`,
      });
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="flex flex-col sm:flex-row gap-4">
      <Button
        onClick={() => handleRunCron('generate')}
        disabled={!!loading}
        className="flex-1"
        variant="outline"
      >
        {loading === 'generate' ? (
          <Loader2 className="animate-spin" />
        ) : (
          <PlayCircle />
        )}
        1. Generate Advisories
      </Button>

      <Button
        onClick={() => handleRunCron('process')}
        disabled={!!loading}
        className="flex-1"
        variant="outline"
      >
        {loading === 'process' ? (
          <Loader2 className="animate-spin" />
        ) : (
          <PlayCircle />
        )}
        2. Process Advisories
      </Button>

      <Button
        onClick={() => handleRunCron('send')}
        disabled={!!loading}
        className="flex-1"
        variant="destructive"
      >
        {loading === 'send' ? (
          <Loader2 className="animate-spin" />
        ) : (
          <PlayCircle />
        )}
        3. Send SMS Alerts
      </Button>
    </div>
  );
}
