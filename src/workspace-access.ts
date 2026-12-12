export class WorkspaceAccessError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "WorkspaceAccessError";
  }
}

/**
 * Escolhe o workspace da consulta.
 * Usuário OAuth nunca herda TRACIONO_WORKSPACE_ID: ou é o único workspace
 * dele, ou ele informa o id. Conta de serviço só usa o padrão se for membro.
 * Id fora da lista é recusado antes de consultar as tabelas do CRM.
 */
export function pickWorkspace(input: {
  requested: string | undefined;
  allowed: readonly string[];
  mode: "user" | "service";
  serviceDefault: string;
}): string {
  const requested = input.requested?.trim() ?? "";
  const allowed = new Set(input.allowed);
  if (requested) {
    if (!allowed.has(requested)) {
      throw new WorkspaceAccessError("workspace não autorizado para esta conta");
    }
    return requested;
  }
  if (input.mode === "user") {
    if (input.allowed.length === 1) return input.allowed[0]!;
    if (input.allowed.length === 0) {
      throw new WorkspaceAccessError("esta conta não participa de nenhum workspace");
    }
    throw new WorkspaceAccessError("informe workspace_id: esta conta participa de mais de um workspace");
  }
  if (input.serviceDefault && allowed.has(input.serviceDefault)) return input.serviceDefault;
  throw new WorkspaceAccessError("workspace_id não informado e a conta de serviço não tem acesso ao workspace padrão");
}
