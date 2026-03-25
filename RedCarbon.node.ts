import {
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';

export class RedCarbon implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'RedCarbon',
		name: 'redCarbon',
		icon: 'file:redcarbon.svg',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Interagisci con la piattaforma RedCarbon',
		defaults: { name: 'RedCarbon' },
		inputs: ['main'],
		outputs: ['main'],
		credentials: [
			{
				name: 'redCarbonApi',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Case', value: 'case' },
					{ name: 'Security Event', value: 'securityEvent' },
					{ name: 'Report', value: 'report' },
					{ name: 'IOC', value: 'ioc' },
				],
				default: 'case',
			},
			// --- OPERATIONS: CASE ---
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				displayOptions: { show: { resource: ['case'] } },
				options: [
					{ name: 'Get', value: 'get', description: 'Ottieni un caso tramite ID' },
					{ name: 'Search', value: 'search', description: 'Cerca tra i casi' },
					{ name: 'Notify', value: 'notify', description: 'Invia una notifica per un caso' },
					{ name: 'Set Parent', value: 'setParent', description: 'Imposta un caso genitore' },
				],
				default: 'get',
			},
			// --- OPERATIONS: SECURITY EVENT ---
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				displayOptions: { show: { resource: ['securityEvent'] } },
				options: [
					{ name: 'Create', value: 'create', description: 'Crea un nuovo evento di sicurezza' },
					{ name: 'Get for Case', value: 'getForCase', description: 'Ottieni l\'evento associato a un caso' },
				],
				default: 'create',
			},
			// --- PARAMETERS (Esempio per Get Case) ---
			{
				displayName: 'Case ID',
				name: 'caseId',
				type: 'string',
				displayOptions: {
					show: {
						resource: ['case'],
						operation: ['get', 'notify'],
					},
				},
				default: '',
				required: true,
			},
			// --- PARAMETERS (Esempio per Create Security Event) ---
			{
				displayName: 'Title',
				name: 'title',
				type: 'string',
				displayOptions: { show: { resource: ['securityEvent'], operation: ['create'] } },
				default: '',
				required: true,
			},
			{
				displayName: 'Description',
				name: 'description',
				type: 'string',
				displayOptions: { show: { resource: ['securityEvent'], operation: ['create'] } },
				default: '',
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];
		const credentials = await this.getCredentials('redCarbonApi');
		const region = credentials.region as string;

		for (let i = 0; i < items.length; i++) {
			try {
				const resource = this.getNodeParameter('resource', i) as string;
				const operation = this.getNodeParameter('operation', i) as string;

				let responseData;
				const baseUrl = `https://api.${region}.redcarbon.ai/v1`;

				if (resource === 'case') {
					if (operation === 'get') {
						const caseId = this.getNodeParameter('caseId', i) as string;
						responseData = await this.helpers.request.call(this, {
							method: 'GET',
							uri: `${baseUrl}/cases/${caseId}`,
							headers: { 'ApiToken': credentials.apiToken },
							json: true,
						});
					}
					// Implementa qui search, notify, etc...
				} else if (resource === 'securityEvent') {
					if (operation === 'create') {
						const body = {
							title: this.getNodeParameter('title', i),
							description: this.getNodeParameter('description', i),
						};
						responseData = await this.helpers.request.call(this, {
							method: 'POST',
							uri: `${baseUrl}/security-events`,
							headers: { 'ApiToken': credentials.apiToken },
							body,
							json: true,
						});
					}
				}

				const executionData = this.helpers.constructExecutionMetaData(
					this.helpers.returnJsonArray(responseData),
					{ itemData: { item: i } },
				);
				returnData.push(...executionData);
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({ json: { error: error.message } });
					continue;
				}
				throw error;
			}
		}

		return [returnData];
	}
}
