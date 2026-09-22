export interface RequestUrlParam {
	url: string;
	method?: string;
	headers?: Record<string, string>;
	contentType?: string;
	body?: string;
	throw?: boolean;
}

type Response = {
	status: number;
	text: string;
	json: unknown;
};

type RequestHandler = (request: RequestUrlParam) => Promise<Response>;

let requestHandler: RequestHandler = async () => ({ status: 200, text: "{}", json: {} });

export function setRequestHandler(handler: RequestHandler): void {
	requestHandler = handler;
}

export async function requestUrl(request: RequestUrlParam): Promise<Response> {
	return await requestHandler(request);
}
