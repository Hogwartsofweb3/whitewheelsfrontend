import { apiClient } from './client';

export interface VehicleImage {
  id: string;
  public_id: string;
  secure_url: string;
  width: number;
  height: number;
  alt_text: string;
}

export interface VehicleImages {
  /** Public Cloudinary cloud name (null until the backend is configured). */
  cloud_name: string | null;
  exterior: VehicleImage[];
  interior: VehicleImage[];
  surroundings: VehicleImage[];
}

/** Public vehicle type from GET /api/v1/vehicle-types (admin-managed on the backend). */
export interface VehicleTypeSummary {
  id: string;
  slug: string;
  name: string;
  description: string;
  seatCapacity: number;
  /** null = unlimited (customer picks any quantity). */
  maxQuantity: number | null;
  images?: VehicleImages;
}

export async function listVehicleTypes(): Promise<VehicleTypeSummary[]> {
  const { data } = await apiClient.get('/api/v1/vehicle-types');
  return data.data as VehicleTypeSummary[];
}

/** Cloudinary delivery URL with on-the-fly format/quality/size (see backend docs/vehicle-images.md). */
export function cloudinaryUrl(
  cloudName: string,
  publicId: string,
  transforms = 'f_auto,q_auto,w_720,h_420,c_fill,g_auto',
): string {
  return `https://res.cloudinary.com/${cloudName}/image/upload/${transforms}/${publicId}`;
}
