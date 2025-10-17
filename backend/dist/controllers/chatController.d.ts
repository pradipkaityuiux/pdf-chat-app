import { Request, Response } from 'express';
interface ChatRequest extends Request {
    body: {
        message: string;
        conversationHistory?: Array<{
            role: 'user' | 'assistant';
            content: string;
        }>;
    };
}
export declare const chatWithDocuments: (req: ChatRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export {};
//# sourceMappingURL=chatController.d.ts.map