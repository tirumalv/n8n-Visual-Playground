import { NodeType, NodeData } from './types';
import { Webhook, Globe, Code, Bot, Calendar, MessageSquare, Mail } from 'lucide-react';

export const NODE_TYPES: Record<NodeType, { icon: any; color: string; label: string; description: string }> = {
  'webhook': {
    icon: Webhook,
    color: '#ff6d5a', // n8n orange
    label: 'Webhook',
    description: 'Starts the workflow when a URL is called.',
  },
  'schedule': {
    icon: Calendar,
    color: '#00bb83', // Green
    label: 'Schedule',
    description: 'Triggers workflow at specific times.',
  },
  'http-request': {
    icon: Globe,
    color: '#5c6bc0', // Blue
    label: 'HTTP Request',
    description: 'Makes an HTTP request to an API.',
  },
  'code': {
    icon: Code,
    color: '#fb8c00', // Orange
    label: 'Code',
    description: 'Run custom JavaScript code.',
  },
  'gemini': {
    icon: Bot,
    color: '#8ab4f8', // Google Blue
    label: 'Gemini AI',
    description: 'Use Google Gemini to process text/data.',
  },
  'slack': {
    icon: MessageSquare,
    color: '#E01E5A',
    label: 'Slack',
    description: 'Post messages to Slack.',
  },
  'email': {
    icon: Mail,
    color: '#ffc107',
    label: 'Email',
    description: 'Send emails via SMTP.',
  }
};

export const INITIAL_NODES: any[] = [
  {
    id: '1',
    type: 'webhook',
    position: { x: 100, y: 150 },
    data: { label: 'Start Trigger', description: 'Listens for POST events' }
  },
  {
    id: '2',
    type: 'gemini',
    position: { x: 450, y: 150 },
    data: { label: 'Summarize Data', description: 'AI Processing' }
  },
  {
    id: '3',
    type: 'slack',
    position: { x: 800, y: 150 },
    data: { label: 'Notify Team', description: 'Post summary to #general' }
  }
];

export const INITIAL_EDGES: any[] = [
  { id: 'e1-2', source: '1', target: '2' },
  { id: 'e2-3', source: '2', target: '3' }
];
