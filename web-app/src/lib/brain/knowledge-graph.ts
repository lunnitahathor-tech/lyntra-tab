import { lyntraSupabase } from '@/lib/supabase';
import {
    BrainGraphNode,
    BrainGraphEdge,
    BrainGraphNeighborhood
} from './contracts';

/**
 * Knowledge Graph Service
 * Manages operational entities and their relationships.
 */

/**
 * Ensures a node exists in the graph for a given entity.
 */
export async function upsertGraphNode(params: {
    companyId: string;
    nodeType: string;
    entityType: string;
    entityId: string;
    label: string;
    metadata?: any;
}): Promise<BrainGraphNode> {
    const { data, error } = await lyntraSupabase
        .from('brain_graph_nodes')
        .upsert([{
            company_id: params.companyId,
            node_type: params.nodeType,
            entity_type: params.entityType,
            entity_id: params.entityId,
            canonical_label: params.label,
            metadata: params.metadata || {},
            last_seen_at: new Date().toISOString()
        }], { onConflict: 'company_id,entity_type,entity_id' })
        .select()
        .single();

    if (error) {
        console.error('[KnowledgeGraph] Upsert node error:', error);
        throw error;
    }

    return data as BrainGraphNode;
}

/**
 * Creates or updates an edge between two nodes.
 */
export async function upsertGraphEdge(params: {
    companyId: string;
    sourceNodeId: string;
    targetNodeId: string;
    edgeType: string;
    strength?: number;
    metadata?: any;
}): Promise<BrainGraphEdge> {
    const { data, error } = await lyntraSupabase
        .from('brain_graph_edges')
        .upsert([{
            company_id: params.companyId,
            source_node_id: params.sourceNodeId,
            target_node_id: params.targetNodeId,
            edge_type: params.edgeType,
            strength: params.strength || 1.0,
            metadata: params.metadata || {}
        }], { onConflict: 'company_id,source_node_id,target_node_id,edge_type' })
        .select()
        .single();

    if (error) {
        console.error('[KnowledgeGraph] Upsert edge error:', error);
        throw error;
    }

    return data as BrainGraphEdge;
}

/**
 * Retrieves the local neighborhood of a node.
 */
export async function getNeighborhood(
    companyId: string,
    entityType: string,
    entityId: string
): Promise<BrainGraphNeighborhood | null> {
    // 1. Find center node
    const { data: centerNode } = await lyntraSupabase
        .from('brain_graph_nodes')
        .select('*')
        .eq('company_id', companyId)
        .eq('entity_type', entityType)
        .eq('entity_id', entityId)
        .single();

    if (!centerNode) return null;

    // 2. Fetch edges (both directions)
    const { data: edges } = await lyntraSupabase
        .from('brain_graph_edges')
        .select('*')
        .eq('company_id', companyId)
        .or(`source_node_id.eq.${centerNode.id},target_node_id.eq.${centerNode.id}`);

    if (!edges) return { center_node: centerNode as BrainGraphNode, edges: [], related_nodes: [] };

    // 3. Fetch related nodes
    const relatedIds = edges.map(e => e.source_node_id === centerNode.id ? e.target_node_id : e.source_node_id);
    const { data: relatedNodes } = await lyntraSupabase
        .from('brain_graph_nodes')
        .select('*')
        .in('id', relatedIds);

    return {
        center_node: centerNode as BrainGraphNode,
        edges: edges as BrainGraphEdge[],
        related_nodes: (relatedNodes || []) as BrainGraphNode[]
    };
}



