// src/modules/deliveries/delivery.controller.ts
import type { Request, Response } from "express";
import { sendResponse } from "../../utils/sendResponse.js";
import * as deliveryService from "./delivery.service.js";

export async function assignDelivery(req: Request, res: Response) {
  const delivery = await deliveryService.assignDelivery(req.user!.id, res.locals.body);
  sendResponse(res, {
    statusCode: 201,
    message: "Delivery staff assigned",
    data: delivery 
  });
}

export async function listDeliveries(req: Request, res: Response) {
  const { deliveries, meta } = await deliveryService.listDeliveries(req.user!, res.locals.query);
  sendResponse(res, {
    message: "Deliveries fetched",
    data: deliveries, meta 
  });
}

export async function updateDeliveryStatus(req: Request, res: Response) {
  const delivery = await deliveryService.updateDeliveryStatus(req.user!, res.locals.params.id, res.locals.body);
  sendResponse(res, {
    message: "Delivery status updated", 
    data: delivery
  });
}

export async function confirmDelivery(req: Request, res: Response) {
  const delivery = await deliveryService.confirmDelivery(req.user!, res.locals.params.id, res.locals.body);
  sendResponse(res, { 
    message: "Delivery confirmed. Booking completed.",
    data: delivery 
  });
}
