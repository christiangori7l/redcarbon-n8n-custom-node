import {
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class RedCarbonApi implements ICredentialType {
	name = 'redCarbonApi';
	displayName = 'RedCarbon API';
	documentationUrl = 'https://redcarbon.ai/docs/api';
	properties: INodeProperties[] = [
		{
			displayName: 'API Token',
			name: 'apiToken',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
		},
		{
			displayName: 'Region',
			name: 'region',
			type: 'options',
			options: [
				{ name: 'Europe (EU1)', value: 'eu1' },
				{ name: 'US (US1)', value: 'us1' },
			],
			default: 'eu1',
			description: 'La regione geografica della tua istanza RedCarbon',
		},
	];
}
