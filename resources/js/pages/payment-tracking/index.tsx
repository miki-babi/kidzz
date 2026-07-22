import { Head } from '@inertiajs/react';
import {
    PaymentTrackingTable
    
} from '@/components/payments/payment-tracking-table';
import type {Tracking} from '@/components/payments/payment-tracking-table';

interface Props {
    trackings: Tracking[];
}

export default function PaymentTrackingIndex({ trackings }: Props) {
    return (
        <>
            <Head title="Payment Tracking" />

            <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
                <h1 className="text-3xl font-black tracking-tight text-neutral-900 dark:text-white">
                    Payment Tracking
                </h1>
                <p className="mt-2 text-sm font-medium text-neutral-500">
                    Current plan status for free and premium accounts.
                </p>

                <PaymentTrackingTable trackings={trackings} />
            </div>
        </>
    );
}
