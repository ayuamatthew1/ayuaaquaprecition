export interface AlertType {
  id: string,
  title: string,
  message: string,
  severity: "INFO" | "WARNING" | "HIGH" | "CRITICAL",
  status: "ACTIVE" | "ACKNOWLEDGED" | "RESOLVED",
  createdAt: Date,
  resolvedAt: Date | null,
}