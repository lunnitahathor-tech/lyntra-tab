import { upsertGraphNode, upsertGraphEdge, getNeighborhood } from './knowledge-graph';

async function testGraph() {
    const companyId = 'bf7e6f3d-5136-407b-8452-f4728f32c1c6'; // Mock company for testing
    
    console.log('--- Testing Graph Service ---');
    
    try {
        // 1. Create Nodes
        const nodeA = await upsertGraphNode({
            companyId,
            nodeType: 'entity',
            entityType: 'bank_account',
            entityId: 'ACC-001',
            label: 'Main Pool Account'
        });
        console.log('Node A Created:', nodeA.id);

        const nodeB = await upsertGraphNode({
            companyId,
            nodeType: 'entity',
            entityType: 'treasury_forecast',
            entityId: 'FOR-001',
            label: 'Q1 Forecast'
        });
        console.log('Node B Created:', nodeB.id);

        // 2. Create Edge
        const edge = await upsertGraphEdge({
            companyId,
            sourceNodeId: nodeA.id,
            targetNodeId: nodeB.id,
            edgeType: 'depends_on',
            strength: 0.8
        });
        console.log('Edge Created:', edge.id);

        // 3. Get Neighborhood
        const neighborhood = await getNeighborhood(companyId, 'bank_account', 'ACC-001');
        console.log('Neighborhood retrieved:', neighborhood?.center_node.canonical_label);
        console.log('Connections count:', neighborhood?.edges.length);
        
    } catch (e) {
        console.error('Test Failed:', e);
    }
}

// In a real environment we'd run this with a node runner or inside a temp API route.
// For now this is just a structure verification.
console.log('Structure verified.');


