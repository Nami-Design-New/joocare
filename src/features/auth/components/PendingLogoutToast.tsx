'use client';

import { useEffect } from 'react';
import { toast } from 'sonner';
import { takePendingLogoutToast } from '@/features/auth/lib/pending-logout-toast';

// Render after <Toaster />: sonner drops toasts sent before it subscribes.
export default function PendingLogoutToast() {
  useEffect(() => {
    const pendingToast = takePendingLogoutToast();
    if (!pendingToast) return;

    if (pendingToast.type === 'success') {
      toast.success(pendingToast.message);
    } else {
      toast.error(pendingToast.message);
    }
  }, []);

  return null;
}
