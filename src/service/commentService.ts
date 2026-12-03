import { api } from "./api";

export const ASSESSMENTS = [
  "EXCELLENT",
  "GOOD",
  "AVERAGE",
  "POOR",
  "VERY_POOR",
] as const;

export type Assessment = (typeof ASSESSMENTS)[number];

export interface Comment {
  commentsId: string;
  comment?: string | null;
  status: string;
  assessment?: Assessment | null;
  date: string;
  usersId?: string | null;
  hospitalsID: string;
  author?: string | null;
  atendimento?: number | null;
  estrutura?: number | null;
  limpeza?: number | null;
  organizacao?: number | null;
  photos?: string[];
}

export interface CreateCommentRequest {
  hospitaisId: string;
  assessment: Assessment;
  comments?: string;
  atendimento: number;
  estrutura: number;
  limpeza: number;
  organizacao: number;
}

export function getComments() {
  return api.get<Comment[]>("/comments");
}

export function createComment(data: CreateCommentRequest) {
  return api.post<unknown>("/comments", data);
}

export function deleteComment(id: string) {
  return api.delete<void>(`/comments/${encodeURIComponent(id)}`);
}

export function assessmentToRating(assessment: Assessment | null | undefined): number | null {
  switch (assessment) {
    case "EXCELLENT": return 5;
    case "GOOD": return 4;
    case "AVERAGE": return 3;
    case "POOR": return 2;
    case "VERY_POOR": return 1;
    default: return null;
  }
}

export function ratingToAssessment(rating: number): Assessment {
  if (rating >= 5) return "EXCELLENT";
  if (rating === 4) return "GOOD";
  if (rating === 3) return "AVERAGE";
  if (rating === 2) return "POOR";
  return "VERY_POOR";
}

export function isApproved(comment: Comment): boolean {
  return comment.status === "APPROVED";
}

export function commentsForHospital(comments: Comment[], hospitalId: string): Comment[] {
  return comments.filter((comment) => comment.hospitalsID === hospitalId && isApproved(comment));
}
