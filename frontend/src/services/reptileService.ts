import { apiBaseUrl, apiRequest } from "./apiClient";
import type { Equipment } from "@/types/equipment";
import type { CareGuide, Reptile } from "@/types/reptile";

interface Collection<T> {
  data: T[];
}

interface Detail<T> {
  data: T;
}

export interface ReptileFilters {
  species?: string;
  careLevel?: string;
  search?: string;
  status?: string;
  minPrice?: string;
  maxPrice?: string;
}

export function getReptiles(filters: ReptileFilters = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value) params.set(key, value);
  }
  const queryString = params.toString();
  const query = queryString ? `?${queryString}` : "";
  return apiRequest<Collection<Reptile>>(`/reptiles${query}`).then((result) => result.data);
}

export function updateReptile(token: string, id: string, values: { status: string }) {
  return apiRequest<Detail<Reptile>>(
    `/reptiles/${encodeURIComponent(id)}`,
    { method: "PATCH", body: JSON.stringify(values) },
    token
  );
}

export function getReptile(slug: string) {
  return apiRequest<Detail<Reptile>>(`/reptiles/${encodeURIComponent(slug)}`).then(
    (result) => result.data
  );
}

export function getCareGuides() {
  return apiRequest<Collection<CareGuide>>("/care-guides").then((result) => result.data);
}

export function getAdminCareGuides(token: string) {
  return apiRequest<Collection<CareGuide>>("/care-guides/admin", {}, token).then(
    (result) => result.data
  );
}

export function saveCareGuide(
  token: string,
  values: {
    slug: string;
    title: string;
    category: string;
    excerpt: string;
    content: string;
    readMinutes: number;
  }
) {
  return apiRequest<Detail<CareGuide>>(
    "/care-guides",
    { method: "POST", body: JSON.stringify(values) },
    token
  );
}

export function setCareGuidePublished(token: string, id: string, published: boolean) {
  return apiRequest<Detail<CareGuide>>(
    `/care-guides/${encodeURIComponent(id)}`,
    { method: "PATCH", body: JSON.stringify({ published }) },
    token
  );
}

export function getCareGuide(slug: string) {
  return apiRequest<Detail<CareGuide>>(`/care-guides/${encodeURIComponent(slug)}`).then(
    (result) => result.data
  );
}

export function getEquipment() {
  return apiRequest<Collection<Equipment>>("/equipment").then((result) => result.data);
}

export function verifyCertificate(number: string) {
  return apiRequest<Detail<{
    certificateNumber: string;
    issuedAt: string;
    reptile: {
      code: string;
      name: string;
      species: string;
      morph: string;
      captiveBred: boolean;
    };
  }>>(`/certificates/${encodeURIComponent(number)}`).then((result) => result.data);
}

export function getCertificatePdfUrl(number: string) {
  return `${apiBaseUrl}/certificates/${encodeURIComponent(number)}/pdf`;
}
