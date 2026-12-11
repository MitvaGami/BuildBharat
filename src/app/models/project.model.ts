export type ProjectStatus = 'OPEN' | 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED';

/** Settings for the 3D model of the building. */
export interface BuildingModel {
  floors: number;
  width: number;                // metres, front elevation width
  depth: number;                // metres
  floorHeight: number;          // metres
  elevationImage?: string;      // front elevation, stored as a small JPEG data URL
}

export interface Project {
  id: string;
  builderEmail: string;
  name: string;
  location: string;
  area: number;                 // sq ft
  totalFlats: number;
  quotation: number;            // amount the builder offers for the work (INR)
  description: string;
  status: ProjectStatus;
  assignedContractorEmail?: string;
  percentComplete: number;
  createdAt: string;            // ISO date
  model?: BuildingModel;
}

export interface ProjectUpdate {
  id: string;
  projectId: string;
  postedBy: string;
  message: string;
  percentComplete: number;
  date: string;                 // ISO date
}
