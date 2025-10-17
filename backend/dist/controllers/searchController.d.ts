import { Request, Response } from 'express';
interface SearchRequest extends Request {
    body: {
        query: string;
        topK?: number;
    };
}
export declare const searchDocuments: (req: SearchRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export {};
//# sourceMappingURL=searchController.d.ts.map