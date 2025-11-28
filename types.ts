import * as THREE from 'three';

export enum SecurityStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  CLEAN = 'CLEAN',
  WARNING = 'WARNING',
  MALICIOUS = 'MALICIOUS',
  BLOCKED = 'BLOCKED'
}

export interface SimulationStep {
  id: string;
  title: string;
  description: string;
  technicalDetails: string[];
  position: [number, number, number]; // 3D coordinates
  status: SecurityStatus;
  cameraFocus: [number, number, number]; // Where the camera looks
  nodeHighlight: string; // ID of the node to glow
}

export interface NodeData {
  id: string;
  label: string;
  subLabel?: string;
  position: [number, number, number];
  type: 'sender' | 'cloud' | 'dns' | 'seg' | 'seg_component' | 'server' | 'inbox';
  color: string;
}

export interface EmailMetadata {
  from: string;
  to: string;
  subject: string;
  tags: string[];
}