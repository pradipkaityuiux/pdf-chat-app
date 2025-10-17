import { Request, Response } from 'express';
interface UploadRequest extends Request {
    files?: any[];
}
export declare const uploadPDF: (req: UploadRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export {};
//# sourceMappingURL=uploadController.d.ts.map