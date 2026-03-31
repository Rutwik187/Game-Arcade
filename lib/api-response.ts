import { NextResponse } from "next/server"

export const apiSuccess = <T>(data: T, status = 200) =>
  NextResponse.json({ success: true, data }, { status })

export const apiError = (message: string, status = 400, details?: unknown) =>
  NextResponse.json({ success: false, error: message, details }, { status })

export const apiPaginated = <T>(
  data: T[], total: number, page: number, limit: number,
) => NextResponse.json({
  success: true,
  data,
  pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
})
