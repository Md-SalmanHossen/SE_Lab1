// src/modules/repairs/repair.controller.ts
import type { Request, Response } from "express";
import { sendResponse } from "../../utils/sendResponse.js";
import * as repairService from "./repair.service.js";

export async function startRepair(req: Request, res: Response) {
  const repair = await repairService.startRepair(req.user!.id, res.locals.body);
  sendResponse(res, { statusCode: 201, message: "Repair started", data: repair });
}

export async function addProgress(req: Request, res: Response) {
  const update = await repairService.addProgress(req.user!.id, res.locals.params.id, res.locals.body);
  sendResponse(res, { statusCode: 201, message: "Progress added", data: update });
}

export async function completeRepair(req: Request, res: Response) {
  const result = await repairService.completeRepair(req.user!.id, res.locals.params.id, res.locals.body);
  sendResponse(res, { message: "Repair completed and invoice generated", data: result });
}

export async function getRepair(req: Request, res: Response) {
  const repair = await repairService.getRepair(req.user!, res.locals.params.id);
  sendResponse(res, { message: "Repair fetched", data: repair });
}
