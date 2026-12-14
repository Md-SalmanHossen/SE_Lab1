// src/modules/diagnoses/diagnosis.controller.ts
import type { Request, Response } from "express";
import { sendResponse } from "../../utils/sendResponse.js";
import * as diagnosisService from "./diagnosis.service.js";

export async function submitDiagnosis(req: Request, res: Response) {
  const diagnosis = await diagnosisService.submitDiagnosis(req.user!.id, res.locals.body);
  sendResponse(res, {
    statusCode: 201, 
    message: "Diagnosis submitted", 
    data: diagnosis 
  });
}

export async function getDiagnosis(req: Request, res: Response) {
  const diagnosis = await diagnosisService.getDiagnosis(req.user!, res.locals.params.id);
  sendResponse(res, { 
    message: "Diagnosis fetched", 
    data: diagnosis 
  });
}

export async function respondToDiagnosis(req: Request, res: Response) {
  const diagnosis = await diagnosisService.respondToDiagnosis(
    req.user!.id,
    res.locals.params.id,
    res.locals.body,
  );
  sendResponse(res, {
    message: "Response saved",
    data: diagnosis 
  });
}
