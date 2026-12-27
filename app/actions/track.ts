"use server";

import { findTrackOrder, type TrackOrderResult } from "@/lib/orders";

export async function trackOrder(code: string): Promise<TrackOrderResult> {
    return findTrackOrder(code);
}
