import { z } from "zod";
import { ESSAY_ATTACHMENT_MAX_BYTES, ESSAY_ATTACHMENT_MAX_FILES, ESSAY_DOCUMENT_CHARS, ESSAY_GUIDE_MODES, ESSAY_MAX_SECTIONS, ESSAY_MAX_SOURCES, ESSAY_MAX_WORDS, ESSAY_PATIENT_COUNTS, ESSAY_REQUIREMENTS_CHARS } from '@/constants/essay'
import { EXTRACTABLE_MIME_TYPES } from '@/constants/materialPreparation'
import { safeJsonParse } from '@/helpers/safeJsonParse'

export const WolfekPracticeReferenceSchema = z.object({
  category: z.string().min(1).max(256), sessionId: z.uuid().nullable(), version: z.number().int().nonnegative(),
  questionId: z.guid(), revision: z.string().regex(/^[a-f0-9]{64}$/),
  selected: z.number().int().min(0).max(19).nullable().optional(),
}).strict()
export const WolfekQuestionSchema = z.object({
  route: z.enum(['kierunki', 'panel.home', 'panel.results', 'learning.practice']),
  question: z.string({ error: 'Wpisz pytanie do Wolfka.' }).trim().min(2).max(300),
  origin: z.enum(['typed', 'prepared']), preparedQuestionId: z.string().max(128).nullable(),
  submissionId: z.uuid(), practice: WolfekPracticeReferenceSchema.nullable(),
  recentMessages: z.array(z.object({ role: z.enum(['user', 'assistant']), text: z.string().max(2000) }).strict()).max(4).optional(),
}).strict().refine((input) => input.route !== 'learning.practice' || input.practice !== null,
  { message: 'Wybierz aktualną kartę.', path: ['question'] })
export const WolfekPackSchema = z.object({
  version: z.string(), instructions: z.unknown(), diagnostics: z.record(z.string(), z.unknown()),
  options: z.array(z.object({
    id: z.string(), topic: z.string().nullable(), covers: z.string(), template: z.string(),
    requiredFacts: z.array(z.string()),
    conditions: z.array(z.object({ path: z.string(), equals: z.union([z.string(), z.boolean(), z.number(), z.null()]) })),
    action: z.object({ type: z.string(), destinationKey: z.string() }).nullable(),
  })),
})
export const WolfekJevResponseSchema = z.object({
  model: z.string(), answers: z.object({
    response: z.object({ type: z.literal('choice'), choice: z.string(),
      confidence: z.number().min(0).max(1), probabilities: z.record(z.string(), z.number().min(0).max(1)) }),
    needs_clarification: z.object({ type: z.literal('noul'), noul: z.number().min(0).max(1) }),
    answer_coverage: z.object({ type: z.literal('score'), score: z.number().min(0).max(3),
      confidence: z.number().min(0).max(1), probabilities: z.record(z.string(), z.number().min(0).max(1)),
      legend: z.record(z.string(), z.unknown()) }),
  }), usage: z.object({ input_tokens: z.number().int().nonnegative(), output_tokens: z.number().int().nonnegative() }),
})
const WolfekPreparedAnswerSchema = z.object({
  responses: z.array(z.string()).min(1), destinationKey: z.string().optional(),
}).strict()
export const WolfekPreparedAnswersSchema = z.object({
  kierunki: z.record(z.string(), WolfekPreparedAnswerSchema),
  'panel.home': z.record(z.string(), WolfekPreparedAnswerSchema),
  'panel.results': z.record(z.string(), WolfekPreparedAnswerSchema),
  'learning.practice': z.record(z.string(), WolfekPreparedAnswerSchema),
}).strict()

export const PracticeCategorySchema = z.string().min(1).max(256)
export const PracticeStartSchema = z.uuid()
export const PracticeResetSchema = z.object({
  category: PracticeCategorySchema, sessionId: z.guid(), eventId: z.uuid(),
  version: z.coerce.number().int().min(0),
}).strict()
export const ReviewedPracticeSupportSchema = z.object({
  questionId: z.guid(), revision: z.string().regex(/^[a-f0-9]{64}$/),
  topic: z.string().trim().min(1).max(300),
  hints: z.array(z.string().trim().min(1).max(1500)).max(8),
  explanation: z.string().trim().min(1).max(10000).nullable(),
  source: z.string().trim().min(1), reviewer: z.string().trim().min(1),
  reviewedAt: z.iso.date(),
  material: z.object({ label: z.string().trim().min(1).max(120),
    href: z.string().regex(/^\/panel\/(?:kursy|nauka|procedury)\/[a-z0-9%\-/]+$/i) }).optional(),
})
export const JevConfigSchema = z.object({
  mode: z.enum(['shadow', 'active']), apiKey: z.string().trim().min(1),
  minConfidence: z.coerce.number().min(0).max(1).optional(),
}).refine((config) => config.mode !== 'active' || config.minConfidence !== undefined)
export const WolfekAdminFiltersSchema = z.object({
  view: z.enum(['insights', 'audit', 'errors', 'usage']),
  source: z.enum(['all', 'panel', 'kierunki', 'practice']),
  status: z.enum(['all', 'success', 'http_error', 'invalid_response', 'timeout', 'error']),
  from: z.iso.date({ error: 'Wybierz poprawną datę.' }), to: z.iso.date({ error: 'Wybierz poprawną datę.' }),
  search: z.string().trim().max(300),
  page: z.coerce.number().int().min(1).max(10_000),
}).strict().superRefine((value, context) => {
  const from = Date.parse(value.from)
  const to = Date.parse(value.to)
  if (!Number.isFinite(from) || !Number.isFinite(to)) return
  if (from > to) context.addIssue({ code: 'custom', path: ['to'],
    message: 'Data „Do” nie może być wcześniejsza niż „Od”.' })
  else if (to - from > 366 * 86_400_000) context.addIssue({ code: 'custom', path: ['to'],
    message: 'Wybierz zakres maksymalnie 366 dni.' })
})
export const WolfekAdminAuditIdSchema = z.uuid()
export const LearningQuestionCardDataSchema = z.object({
  question: z.string().min(1).max(20000),
  answers: z.array(z.object({ option: z.string().min(1).max(10000), isCorrect: z.boolean() }))
    .min(2).max(10),
})
export const PracticeQuestionDataSchema = LearningQuestionCardDataSchema
  .refine((data) => data.answers.filter((answer) => answer.isCorrect).length === 1)
export const PracticeMutationSchema = z.object({
  sessionId: z.preprocess((value) => value === '' ? undefined : value, z.guid().optional()),
  eventId: z.uuid(),
  version: z.coerce.number().int().min(0),
  command: z.enum(['answer', 'hint', 'reveal', 'review', 'skip', 'next', 'finish']),
  questionId: z.preprocess((value) => value === '' ? undefined : value, z.guid().optional()),
  selected: z.preprocess((value) => value === null || value === '' ? undefined : value,
    z.coerce.number().int().min(0).max(9).optional()),
}).refine((value) => value.command !== 'answer' || value.selected !== undefined, {
  path: ['selected'], message: 'Wybierz odpowiedź.',
}).refine((value) => Boolean(value.questionId) || Boolean(value.sessionId), {
  path: ['questionId'], message: 'Wybierz kartę.',
})
export const PracticeReferenceSchema = z.object({
  sessionId: z.guid(), questionId: z.guid(), questionRevision: z.string().regex(/^[a-f0-9]{64}$/),
  attemptId: z.uuid().nullable(), purpose: z.enum(['explain', 'follow_up']),
}).strict()
import { getPreviousStripeReportMonth } from '@/helpers/getPreviousStripeReportMonth'
import { getLexicalContent } from "@/helpers/getLexicalContent";
import { CATEGORIES, TOPIC_TYPES, MAX_CHILDREN, MAX_DEPTH } from "@/types/mindmapTypes";
import { BODY_ZONES } from "@/types/diagnozyTypes";
import { TOOL_COMMAND_NAMES } from "@/constants/toolCommands";
import { PAYMENT_OFFER_KEYS } from "@/constants/paymentOffers";
import {
  RAG_RECENT_CONTEXT_MESSAGES,
  RAG_RECENT_CONTEXT_TEXT_LENGTH,
} from "@/constants/ragCell";

export const CreateCheckoutSchema = z.object({
  offerKey: z.enum(PAYMENT_OFFER_KEYS, {
    error: "Nieprawidłowa oferta płatności.",
  }),
});

export const CheckoutOrderIdSchema = z.string().uuid();

export const CheckoutSessionIdSchema = z
  .string()
  .min(1)
  .max(256)
  .regex(/^cs_(?:test_|live_)?[A-Za-z0-9]+$/);

export const SubscriptionIdSchema = z
  .string()
  .min(1)
  .max(256)
  .regex(/^sub_[A-Za-z0-9]+$/);

export const DeleteTestIdSchema = z.object({
  testId: z
    .string()
    .min(1, "Musisz podać poprawny identyfikator testu.")
    .trim(),
});

export const DeleteNoteIdSchema = z.object({
  noteId: z
    .string()
    .min(1, "Musisz podać poprawny identyfikator notatki.")
    .trim(),
});

export const DeleteMaterialIdSchema = z.object({
  materialId: z
    .string()
    .min(1, "Musisz podać poprawny identyfikator materiału.")
    .trim(),
});

export const DeleteCategorySchema = z.object({
  category: z
    .string()
    .min(1, "Kategoria jest wymagana.")
    .trim(),
});

export const UpdateMottoSchema = z.object({
  motto: z
    .string()
    .min(1, "Motto nie może być puste")
    .max(100, "Motto nie może być dłuższe niż 100 znaków"),
});

export const SignupForSchema = z.object({
  name: z.string().min(1, "Nazwa musi mieć co najmniej 2 znaki.").trim(),
  email: z.email("Proszę podać poprawny email.").trim(),
  password: z
    .string()
    .min(8, { message: "Mieć co najmniej 8 znaków" })
    .regex(/[a-zA-Z]/, { message: "Zawierać co najmniej jedną literę." })
    .regex(/[0-9]/, { message: "Zawierać co najmniej jedną liczbę." })
    .regex(/[^a-zA-Z0-9]/, {
      message: "Zawierać co najmniej jeden znak specjalny.",
    })
    .trim(),
});

export const CreateMessageSchema = z.object({
  email: z.email({ message: "Proszę podać poprawny email" }).trim(),
  message: z
    .string()
    .min(2, { message: "Wiadomość musi mieć co najmniej 2 znaki." })
    .max(350, { message: "Wiadomość nie może być dłuższa niż 350 znaków" })
    .trim(),
});

export const UpdateUsernameSchema = z.object({
  username: z
    .string()
    .min(3, "Nazwa użytkownika musi mieć co najmniej 3 znaki.")
    .max(50, "Nazwa użytkownika może mieć maksymalnie 50 znaków."),
});

export const CreatePostSchema = z.object({
  title: z
    .string()
    .min(3, "Tytuł musi mieć co najmniej 3 znaki")
    .max(100, "Tytuł nie może przekraczać 100 znaków"),
  content: z.string().refine(
    (content) => {
      // Collapse whitespace before measuring: the limit is about how much a
      // reader has to read, and it should not move when the extractor changes
      // how it separates blocks.
      const textContent = getLexicalContent(content).replace(/\s+/g, " ").trim();
      return textContent.length >= 10 && textContent.length <= 2000;
    },
    { message: "Treść musi mieć od 10 do 2000 znaków" }
  ),
  readonly: z.boolean().default(false),
});

export const CreateCommentSchema = z.object({
  content: z
    .string()
    .min(3, "Komentarz musi mieć minimum 3 znaki")
    .max(300, "Komentarz nie może przekraczać 300 znaków"),
  postId: z.string().min(1, "ID posta jest wymagane"),
});

export const DeleteForumPostSchema = z.object({
  postId: z.string().uuid("Nieprawidłowe ID posta"),
});

export const DeleteForumCommentSchema = z.object({
  commentId: z.string().uuid("Nieprawidłowe ID komentarza"),
});

export type CreatePostInput = z.infer<typeof CreatePostSchema>;
export type CreateCommentInput = z.infer<typeof CreateCommentSchema>;

export const MarkForumSeenSchema = z.object({
  scope: z.enum(["posts", "comments"]),
});

export const CreateTestimonialSchema = z.object({
  content: z
    .string()
    .min(10, "Opinia musi mieć co najmniej 10 znaków")
    .max(1000, "Opinia nie może być dłuższa niż 1000 znaków"),
  rating: z
    .number()
    .min(0, "Ocena nie może być mniejsza niż 0")
    .max(5, "Ocena nie może być większa niż 5")
    .multipleOf(0.5, "Ocena musi być podawana w krokach co 0.5"),
  visible: z.coerce.boolean().default(true),
});

/**
 * Schema for validating the data required to start a new test session.
 */
export const StartTestSchema = z.object({
  category: z.string().min(1, "Musisz podać kategorię."),
  numberOfQuestions: z.coerce
    .number()
    .refine((num) => [10, 20, 40].includes(num), {
      message: "Niepoprawna ilość pytań.",
    }),
  durationMinutes: z.coerce
    .number()
    .min(1, "Niepoprawny czas trwania testu.")
    .max(120, "Niepoprawny czas trwania testu."),
  meta: z.string().default("{}"),
});

export const StartPracticeTestSchema = z.object({
  category: z.string().min(1, "Musisz podać kategorię."),
  numberOfQuestions: z.coerce.number().int().refine((num) => [10, 20, 40].includes(num), {
    message: "Niepoprawna ilość pytań.",
  }),
});

export const PracticeProgressVersionSchema = z.object({
  revision: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
  clientId: z.string().uuid(),
});

export const PracticeProgressMetaSchema = z.object({
  practiceProgressVersions: z.record(z.guid(), PracticeProgressVersionSchema).default({}),
}).passthrough();

export const SavePracticeProgressSchema = z.object({
  sessionId: z.string().uuid(),
  answers: z.record(z.guid(), PracticeProgressVersionSchema.extend({
    answerIndex: z.number().int().nonnegative(),
    baseRevision: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
  }).refine((answer) => answer.revision > answer.baseRevision))
    .refine((answers) => Object.keys(answers).length > 0 && Object.keys(answers).length <= 40),
});

export const PracticeSessionIdSchema = z.string().uuid();

/**
 * Schema for validating the data required to create a new test.
 */
export const CreateTestSchema = z.object({
  category: z.string().min(1, { message: "Proszę wybrać kategorię" }),
  // Real curriculum subject the custom category maps to (planner attribution).
  linkedCategory: z
    .string()
    .min(1, { message: "Wybierz przedmiot, do którego przypiszesz kategorię" }),
  question: z
    .string()
    .min(1, { message: "Pole pytania nie może być puste" })
    .max(550, { message: "Długość nie może przekraczać 550 znaków" }),
  answers: z.array(
    z.object({
      option: z
        .string()
        .min(1, { message: "Pole odpowiedzi nie może być puste" })
        .max(350, {
          message: "Odpowiedź nie może być dłuższa niż 350 znaków",
        }),
      isCorrect: z.boolean(),
    })
  ),
});

/**
 * Schema for the AI test generation form (topic → grounded questions).
 */
export const GenerateAITestsSchema = z.object({
  topic: z
    .string()
    .min(3, { message: "Podaj temat lub problem (min. 3 znaki)" })
    .max(500, { message: "Temat nie może przekraczać 500 znaków" })
    .trim(),
  // The select submits `null` when nothing is picked, which fails z.string()'s
  // type check before .min() runs — set `error` so the null case shows the same
  // Polish message instead of Zod's default "expected string, received null".
  linkedCategory: z
    .string({ error: "Wybierz przedmiot, do którego przypiszesz pytania" })
    .min(1, { message: "Wybierz przedmiot, do którego przypiszesz pytania" }),
  categoryName: z
    .string()
    .min(1, { message: "Podaj nazwę kategorii" })
    .max(100, { message: "Nazwa kategorii nie może przekraczać 100 znaków" })
    .trim(),
  questionCount: z.coerce
    .number()
    .int()
    .min(1, { message: "Minimum 1 pytanie" })
    .max(15, { message: "Maksymalnie 15 pytań" }),
})

/**
 * Schema for validating test data imported from a file.
 */
export const TestFileSchema = z.array(
  z.object({
    data: z.object({
      question: z
        .string()
        .min(1, { message: "Pole pytania nie może być puste" })
        .max(650, {
          message: "Długość nie może przekraczać 650 znaków",
        }),
      answers: z
        .array(
          z.object({
            option: z
              .string()
              .min(1, { message: "Pole odpowiedzi nie może być puste" })
              .max(500, {
                message: "Odpowiedź nie może być dłuższa niż 500 znaków",
              }),
            isCorrect: z.boolean(),
          })
        )
        .min(2, { message: "Wymagane są co najmniej 2 opcje odpowiedzi" })
        .max(5, { message: "Maksymalnie 5 opcji odpowiedzi" })
        .refine(
          (answers) => answers.filter((answer) => answer.isCorrect).length === 1,
          { message: "Dokładnie jedna odpowiedź musi być poprawna" }
        ),
    }),
    meta: z.object({
      course: z.string().min(1, { message: "Pole kursu jest wymagane" }),
      category: z.string().min(1, { message: "Pole kategorii jest wymagane" }),
    }),
  })
);

/**
 * Schema for validating data when creating or updating a note.
 */
export const NoteSchema = z.object({
  title: z
    .string()
    .min(1, { message: "Tytuł notatki jest wymagany" })
    .max(256, { message: "Tytuł nie może przekraczać 256 znaków" }),
  content: z
    .string()
    .min(1, { message: "Treść notatki nie może być pusta" })
    .refine(
      (value) => {
        try {
          JSON.parse(value);
          return true;
        } catch {
          return false;
        }
      },
      { message: "Nieprawidłowy format danych edytora" }
    ),
  plainText: z.string().optional(),
  excerpt: z.string().optional(),
  category: z
    .string()
    .min(1, { message: "Kategoria jest wymagana" })
    .max(128, { message: "Nazwa kategorii jest zbyt długa" }),
  tags: z
    .array(
      z
        .string()
        .min(1, { message: "Tag nie może być pusty" })
        .max(50, { message: "Tag nie może przekraczać 50 znaków" })
    )
    .optional()
    .default([]),
  pinned: z.boolean().optional().default(false),
});
export const NoteUpdateSchema = NoteSchema.partial();
/**
 * Type inference for use in TypeScript.
 */
export type NoteInput = z.infer<typeof NoteSchema>;

export const EssayAttachmentsSchema = z.object({
  attachments: z.custom<File[]>(
    (files) => Array.isArray(files) && files.every((file) =>
      file instanceof File && file.size > 0 && /\.(pdf|txt|docx)$/i.test(file.name)),
    'Wybierz niepuste pliki PDF, TXT lub DOCX.',
  )
    .refine((files) => files.length <= ESSAY_ATTACHMENT_MAX_FILES, { error: `Wybierz do ${ESSAY_ATTACHMENT_MAX_FILES} plików.`, abort: true })
    .refine((files) => files.reduce((bytes, file) => bytes + file.size, 0) <= ESSAY_ATTACHMENT_MAX_BYTES, 'Załączniki przekraczają łączny limit 1 MB.'),
})
export const EssayFormAttachmentIndexSchema = z.object({
  attachments: z.string().regex(/^\d{1,2}$/, 'Nieprawidłowy wybór formularza.').transform(Number),
})

export const EssayBriefSchema = z.object({
  course: z.enum(['pielegniarstwo', 'opiekun-medyczny'], { error: 'Wybierz kierunek.' }),
  kind: z.enum(['samoksztalcenie', 'referat', 'esej'], { error: 'Wybierz rodzaj pracy.' }),
  topic: z.string().trim().min(1, 'Podaj temat pracy.').max(300, 'Temat może mieć do 300 znaków.'),
  requirements: z.string().max(ESSAY_REQUIREMENTS_CHARS, 'Wklej do 25 000 znaków wymagań i opisu przypadku.'),
  additional: z.string().max(2000, 'Wpisz do 2000 znaków.'),
  materialIds: z.array(z.uuid()).max(ESSAY_MAX_SOURCES, 'Wybierz do 10 materiałów.'),
  noteIds: z.array(z.uuid()).max(ESSAY_MAX_SOURCES, 'Wybierz do 10 notatek.').default([]),
  patientCount: z.int().min(1).max(ESSAY_PATIENT_COUNTS.length).optional(),
  patientGuide: z.enum(ESSAY_GUIDE_MODES).optional(),
}).refine((brief) => brief.materialIds.length + brief.noteIds.length <= ESSAY_MAX_SOURCES, {
  path: ['materialIds'],
  message: 'Wybierz łącznie do 10 materiałów i notatek.',
})
const SectionSchema = z.object({
  id: z.string().min(1).max(80),
  title: z.string().trim().min(1, 'Podaj tytuł części.').max(300),
  description: z.string().max(1000),
  words: z.number().int().min(0).max(ESSAY_MAX_WORDS),
})
export const EssaySectionsSchema = z.array(SectionSchema).max(ESSAY_MAX_SECTIONS, 'Plan może zawierać do 8 części.')
  .refine((sections) => new Set(sections.map((section) => section.id)).size === sections.length, 'Części muszą mieć różne identyfikatory.')
export const EssaySourcesSchema = z.array(z.object({
  label: z.string().max(500), origin: z.enum(['corpus', 'note', 'material']),
})).max(100)
export const EssayCoverSchema = z.object({
  institution: z.string().trim().max(250).optional(),
  faculty: z.string().trim().max(250).optional(),
  course: z.string().trim().max(200).optional(),
  author: z.string().trim().max(200).optional(),
  supervisor: z.string().trim().max(200).optional(),
})
export const EssayDraftSchema = z.object({
  schemaVersion: z.literal(1),
  brief: z.object({
    ...EssayBriefSchema.shape,
    course: z.string().max(80),
    topic: z.string().max(300),
  }).refine((brief) => brief.materialIds.length + brief.noteIds.length <= ESSAY_MAX_SOURCES, {
    path: ['materialIds'],
    message: 'Wybierz łącznie do 10 materiałów i notatek.',
  }),
  sections: EssaySectionsSchema,
  editorContent: z.string().max(ESSAY_DOCUMENT_CHARS),
  documentId: z.string().max(80),
  savedInLibrary: z.boolean().optional(),
  documentTopic: z.string().max(300),
  cover: EssayCoverSchema.optional(),
  sources: EssaySourcesSchema,
  gaps: z.array(z.string().max(1000)).max(20),
})
export const EssayDownloadSchema = z.object({
  topic: z.string().trim().min(1).max(300),
  editorContent: z.string().min(1, 'Najpierw przygotuj treść pracy.').max(ESSAY_DOCUMENT_CHARS),
  sources: EssaySourcesSchema,
  cover: EssayCoverSchema.optional(),
})
export const WrittenWorkIdSchema = z.uuid()
export const UpdateWrittenWorkSchema = z.object({
  id: WrittenWorkIdSchema,
  title: EssayDownloadSchema.shape.topic,
  content: EssayDownloadSchema.shape.editorContent,
})
export const EssayMaterialPreparationSchema = z.object({ course: EssayBriefSchema.shape.course, materialId: z.uuid() })
export const EssaySourceSelectionSchema = z.object({
  materialIds: EssayBriefSchema.shape.materialIds,
  noteIds: EssayBriefSchema.shape.noteIds,
}).refine((selection) => selection.materialIds.length + selection.noteIds.length <= ESSAY_MAX_SOURCES)
export const EssayMaterialStatusIdsSchema = EssaySourceSelectionSchema.shape.materialIds.min(1)

const EssayPatientPlanSchema = z.object({
  patient: z.int().min(1).max(ESSAY_PATIENT_COUNTS.length),
  title: z.string().trim().max(200).optional(),
  diagnosis: z.string().trim().min(1).max(1500),
  goal: z.string().trim().min(1).max(1500),
  plannedInterventions: z.string().trim().min(1).max(2500),
  completedInterventions: z.string().max(2500).default(''),
  evaluation: z.string().max(1500).default(''),
  evaluationEvidence: z.string().max(1200).optional(),
})
const EssayTableSchema = z.array(z.array(z.string().max(1500)).min(1).max(8)).min(2).max(30)
const EssayTextSectionSchema = z.object({
  id: z.string().max(80).optional(),
  title: z.string().trim().min(1).max(300),
  paragraphs: z.array(z.string().trim().min(1).max(12_000)).max(30).default([]),
  tables: z.union([
    z.array(EssayTableSchema).max(4),
    EssayTableSchema.transform((rows) => [rows]),
  ]).optional(),
  carePlans: z.array(EssayPatientPlanSchema).max(12).optional(),
})
export const EssayTextResponse = z.object({
  status: z.enum(['ready', 'no_source']),
  gaps: z.array(z.string().min(1).max(1000)).max(20),
  usedSources: EssaySourcesSchema.default([]),
  usedPastedCase: z.boolean().optional(),
  usedExampleProfiles: z.boolean().optional(),
  cover: EssayCoverSchema.optional(),
  formAnswers: z.record(z.string(), z.string().max(1500)).optional(),
  formTables: z.record(z.string(), z.array(z.array(z.string().max(1500)).min(1).max(8)).max(30)).optional(),
  sections: z.array(EssayTextSectionSchema).max(ESSAY_MAX_SECTIONS),
})

export const CellSchema = z.object({
  id: z.string(),
  type: z.enum([
    "note",
    "rag",
    "draw",
    "test",
    "flashcard",
    "plan",
    "media",
    "mindmap",
    "essay",
  ]),
  content: z.string(),
}).superRefine((cell, ctx) => {
  if (cell.type !== 'essay' || !cell.content) return
  if (EssayDraftSchema.safeParse(safeJsonParse(cell.content)).success) return
  ctx.addIssue({ code: 'custom', path: ['content'], message: 'Nieprawidłowy szkic pracy pisemnej.' })
});

export const UserCellsListSchema = z.object({
  order: z.array(z.string().min(1, { message: "Lista nie może być pusta" })),
  cells: z.record(z.string(), CellSchema),
}).superRefine(({ order, cells }, ctx) => {
  const uniqueOrder = new Set(order)
  if (uniqueOrder.size !== order.length) {
    ctx.addIssue({ code: "custom", path: ["order"], message: "Lista zawiera duplikaty" })
  }

  for (const id of order) {
    if (!cells[id]) {
      ctx.addIssue({ code: "custom", path: ["order"], message: `Brak komórki ${id}` })
    }
  }

  for (const [key, cell] of Object.entries(cells)) {
    if (!uniqueOrder.has(key)) {
      ctx.addIssue({ code: "custom", path: ["cells", key], message: "Komórka nie jest na liście" })
    }
    if (cell.id !== key) {
      ctx.addIssue({ code: "custom", path: ["cells", key, "id"], message: "Niezgodny identyfikator" })
    }
  }
});

export const DeckIdSchema = z.object({
  deckId: z.string().min(1, "Musisz podać poprawny identyfikator zestawu.").trim(),
});

export const FlashcardIdSchema = z.object({
  cardId: z.string().min(1, "Musisz podać poprawny identyfikator fiszki.").trim(),
});

export const DeckNameSchema = z
  .string({ error: "Nazwa zestawu jest wymagana" })
  .trim()
  .min(1, { message: "Nazwa zestawu jest wymagana" })
  .max(256, { message: "Nazwa nie może przekraczać 256 znaków" });

export const FlashcardContentSchema = z.object({
  questionText: z
    .string({ error: "Pytanie jest wymagane" })
    .trim()
    .min(1, { message: "Pytanie jest wymagane" })
    .max(1000, { message: "Pytanie nie może przekraczać 1000 znaków" }),
  answerText: z
    .string({ error: "Odpowiedź jest wymagana" })
    .trim()
    .min(1, { message: "Odpowiedź jest wymagana" })
    .max(2000, { message: "Odpowiedź nie może przekraczać 2000 znaków" }),
});

export const CreateFlashcardSchema = FlashcardContentSchema.extend({
  deckId: z.string().min(1, "Musisz podać poprawny identyfikator zestawu.").trim(),
});

export const UpdateFlashcardSchema = FlashcardContentSchema.extend({
  cardId: z.string().min(1, "Musisz podać poprawny identyfikator fiszki.").trim(),
});

export const RenameDeckSchema = z.object({
  deckId: z.string().min(1, "Musisz podać poprawny identyfikator zestawu.").trim(),
  name: DeckNameSchema,
});

export const CreateNoteFlashcardSchema = FlashcardContentSchema.extend({
  noteId: z.string().min(1, "Musisz podać poprawny identyfikator notatki.").trim(),
});

export const CreateGeneratedDeckSchema = z.object({
  name: DeckNameSchema,
  cards: z
    .array(FlashcardContentSchema)
    .min(1, { message: "Zestaw musi zawierać co najmniej jedną fiszkę" })
    .max(100, { message: "Zestaw nie może zawierać więcej niż 100 fiszek" }),
});

export const allowedFileTypes = [...EXTRACTABLE_MIME_TYPES, 'video/mp4', 'application/json'] as const

export const MaterialsSchema = z.object({
  title: z.string().min(1, 'Tytuł jest wymagany'),
  key: z.string().min(1, 'Brak niepowtarzalnego klucza'),
  url: z.string().min(1, 'Nieprawidłowy URL pliku'),
  type: z.string().refine((value) => allowedFileTypes.some((type) => type === value), {
    message: 'Nieobsługiwany format pliku. Dozwolone: pdf, txt, mp4, json',
  }),
  category: z.string().min(1, 'Kategoria pliku wymagana.'),
  size: z.number().int().min(1, 'Wymagany rozmiar pliku'),
})

export const SaveMaterialFormSchema = z.object({
  category: MaterialsSchema.shape.category,
  receipt: z.string().min(1, 'Prześlij plik przed zapisaniem.').max(8192, 'Nieprawidłowe potwierdzenie przesłania.'),
})

export const UploadReceiptSchema = z.object({
  userId: z.string(),
  expiresAt: z.number().int(),
  material: MaterialsSchema.omit({ category: true }),
})
export type { MaterialsSchemaType } from '@/types/materialsTypes'

export const SubmitOrderStepsSchema = z.object({
  procedureId: z.string().min(1, "Brak ID procedury"),
  procedureName: z.string().min(1, "Brak nazwy procedury"),
  stepOrder: z.string().min(1, "Brak uporządkowanych kroków").refine(
    (val) => {
      try {
        const parsed = JSON.parse(val);
        return Array.isArray(parsed) && parsed.length > 0;
      } catch {
        return false;
      }
    },
    { message: "Nieprawidłowy format kroków" }
  ),
  timeSpent: z.coerce.number().min(0, "Nieprawidłowy czas"),
});

// --- AI-generated procedure quizzes (Quiz 2.0) ---

const GeneratedQuizOptionListSchema = z
  .array(z.string().min(1))
  .length(4, "Pytanie musi mieć dokładnie 4 odpowiedzi");

const GeneratedQuizAnswerIndexSchema = z
  .number()
  .int()
  .min(0)
  .max(3);

export const GeneratedKnowledgeQuizSchema = z.object({
  procedureName: z.string().min(1),
  questions: z
    .array(
      z.object({
        question: z.string().min(10),
        options: GeneratedQuizOptionListSchema,
        correctAnswer: GeneratedQuizAnswerIndexSchema,
        explanation: z.string().optional().nullable(),
      })
    )
    .min(5, "Quiz musi mieć co najmniej 5 pytań")
    .max(10, "Quiz może mieć maksymalnie 10 pytań"),
});

export const GeneratedSpotErrorQuizSchema = z
  .object({
    procedureName: z.string().min(1),
    steps: z
      .array(
        z.object({
          step: z.string().min(3),
          isCorrect: z.boolean(),
          errorCategory: z
            .enum(["safety", "sequence", "technique", "omission", "measurement"])
            .optional()
            .nullable(),
          explanation: z.string().optional().nullable(),
        })
      )
      .min(5)
      .max(40),
  })
  .refine(
    (quiz) => {
      const errors = quiz.steps.filter((step) => !step.isCorrect).length;
      return errors >= 2 && errors <= 5;
    },
    { message: "Wyzwanie musi zawierać od 2 do 5 błędnych kroków" }
  );

export const GeneratedScenarioQuizSchema = z.object({
  procedureName: z.string().min(1),
  scenario: z.string().min(30),
  question: z.string().min(10),
  options: GeneratedQuizOptionListSchema,
  correctAnswer: GeneratedQuizAnswerIndexSchema,
  explanation: z.string().optional().nullable(),
});

export const GenerateProcedureQuizSchema = z.object({
  procedureId: z.string().min(1, "Brak ID procedury"),
  challengeType: z.enum(["knowledge-quiz", "spot-error", "scenario-based"], {
    message: "Nieznany typ wyzwania",
  }),
});

export const SubmitGeneratedQuizSchema = z.object({
  quizId: z.string().uuid("Nieprawidłowy identyfikator quizu"),
  answers: z.string().min(1, "Brak odpowiedzi").refine(
    (val) => {
      try {
        JSON.parse(val);
        return true;
      } catch {
        return false;
      }
    },
    { message: "Nieprawidłowy format odpowiedzi" }
  ),
  timeSpent: z.coerce.number().min(0, "Nieprawidłowy czas"),
});

export const PracticalExamAnswersSchema = z.record(
  z.string(),
  z.union([z.string(), z.array(z.string())], {
    error: "Odpowiedź musi być tekstem lub listą tekstów.",
  }),
  { error: "Nieprawidłowy format odpowiedzi arkusza." }
);

export const GradePracticalExamSchema = z.object({
  examId: z.string({ error: "Brak identyfikatora egzaminu" }).min(1, "Brak identyfikatora egzaminu"),
  answers: z
    .string({ error: "Brak odpowiedzi" })
    .min(1, "Brak odpowiedzi")
    .transform((value, ctx): unknown => {
      try {
        return JSON.parse(value);
      } catch {
        ctx.addIssue({ code: "custom", message: "Nieprawidłowy format odpowiedzi" });
        return z.NEVER;
      }
    })
    .pipe(PracticalExamAnswersSchema),
  timeSpent: z.coerce.number({ error: "Nieprawidłowy czas" }).min(0, "Nieprawidłowy czas"),
});

/**
 * Validates an AI-generated practical exam before it is persisted, so a malformed
 * generation can never reach the exam runner or the grader. Mirrors the
 * PracticalExam shape in `@/types/praktycznyTypes` (id/image/year are assigned by
 * the action, so they are omitted here).
 */
const GeneratedPatientSchema = z.object({
  name: z.string().min(1),
  pesel: z.string().optional(),
  ward: z.string().min(1),
  description: z.string().min(1),
});

const GeneratedAssessedTaskSchema = z.object({
  type: z.enum(["equipment", "procedure"]),
  title: z.string().min(1),
  items: z.array(z.string().min(1)).min(1),
});

const GeneratedValueFieldSchema = z.object({
  kind: z.literal("value"),
  id: z.string().min(1),
  label: z.string().min(1),
  match: z.enum(["text", "number", "date"]).optional(),
  accepted: z.array(z.string()).optional(),
  range: z.object({ min: z.number().optional(), max: z.number().optional() }).optional(),
  unit: z.string().optional(),
  hint: z.string().optional(),
});

const GeneratedListFieldSchema = z.object({
  kind: z.literal("list"),
  id: z.string().min(1),
  label: z.string().min(1),
  minRequired: z.number().int().nonnegative(),
  lines: z.number().int().positive(),
  acceptedAnswers: z
    .array(
      z.object({
        id: z.string().min(1),
        canonical: z.string().min(1),
        synonyms: z.array(z.string()).optional(),
      })
    )
    .min(1),
  hint: z.string().optional(),
});

const GeneratedChoiceFieldSchema = z.object({
  kind: z.literal("choice"),
  id: z.string().min(1),
  label: z.string().min(1),
  intro: z.string().optional(),
  groups: z
    .array(
      z.object({
        id: z.string().min(1),
        label: z.string().min(1),
        minRequired: z.number().int().nonnegative(),
        options: z
          .array(
            z.object({
              id: z.string().min(1),
              label: z.string().min(1),
              correct: z.boolean(),
            })
          )
          .min(1),
      })
    )
    .min(1),
});

const GeneratedFormFieldSchema = z.discriminatedUnion("kind", [
  GeneratedValueFieldSchema,
  GeneratedListFieldSchema,
  GeneratedChoiceFieldSchema,
]);

const GeneratedExamFormSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  intro: z.string().optional(),
  fields: z.array(GeneratedFormFieldSchema).min(1),
});

export const GeneratedPracticalExamSchema = z.object({
  title: z.string().min(1),
  year: z.number().int().optional(),
  session: z.string().min(1),
  arkusz: z.string().min(1),
  durationMinutes: z.number().int().positive(),
  taskSummary: z.string().min(1),
  assessedTasks: z.array(GeneratedAssessedTaskSchema).min(1),
  patient: GeneratedPatientSchema,
  forms: z.array(GeneratedExamFormSchema).min(1),
});

/**
 * Blog validation schemas
 */

// Helper function for slug validation (will be imported from blogUtils)
const isValidSlug = (slug: string) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);

// Blog status enum
export const BlogStatusEnum = z.enum(['draft', 'published', 'archived']);

// Blog post schemas
export const CreateBlogPostSchema = z.object({
  title: z
    .string()
    .min(5, 'Tytuł musi mieć co najmniej 5 znaków')
    .max(256, 'Tytuł nie może przekraczać 256 znaków'),
  slug: z
    .string()
    .min(5, 'Slug musi mieć co najmniej 5 znaków')
    .max(256, 'Slug nie może przekraczać 256 znaków')
    .refine((slug) => isValidSlug(slug), {
      message: 'Slug może zawierać tylko małe litery, cyfry i myślniki',
    }),
  excerpt: z
    .string()
    .min(50, 'Wstęp musi mieć co najmniej 50 znaków')
    .max(500, 'Wstęp nie może przekraczać 500 znaków'),
  content: z
    .string()
    .min(100, 'Treść musi mieć co najmniej 100 znaków')
    .max(100000, 'Treść nie może przekraczać 100000 znaków'),
  coverImage: z.string().url('Nieprawidłowy URL obrazu').optional().nullable(),
  categoryId: z.string().uuid('Nieprawidłowe ID kategorii').optional().nullable(),
  tags: z
    .array(z.string().uuid('Nieprawidłowe ID tagu'))
    .max(10, 'Możesz dodać maksymalnie 10 tagów')
    .optional(),
  status: BlogStatusEnum.default('draft'),
  publishedAt: z.coerce.date().optional().nullable(),
  metaTitle: z
    .string()
    .max(60, 'Meta tytuł nie może przekraczać 60 znaków')
    .optional(),
  metaDescription: z
    .string()
    .max(160, 'Meta opis nie może przekraczać 160 znaków')
    .optional(),
  metaKeywords: z
    .string()
    .max(256, 'Słowa kluczowe nie mogą przekraczać 256 znaków')
    .optional(),
});

export const UpdateBlogPostSchema = CreateBlogPostSchema
  .partial()
  .extend({
    id: z.string().uuid('Nieprawidłowe ID posta'),
  })
  .refine(
    (data) => {
      const fieldsToUpdate = Object.keys(data).filter((key) => key !== 'id');
      return fieldsToUpdate.length > 0;
    },
    { message: 'Musisz zaktualizować przynajmniej jedno pole' }
  );

export const DeleteBlogPostSchema = z.object({
  id: z.string().uuid('Nieprawidłowe ID posta'),
});

export const PublishBlogPostSchema = z.object({
  id: z.string().uuid('Nieprawidłowe ID posta'),
  publishedAt: z.coerce.date().optional(),
});

// Blog category schemas
export const CreateBlogCategorySchema = z.object({
  name: z
    .string()
    .min(2, 'Nazwa musi mieć co najmniej 2 znaki')
    .max(100, 'Nazwa nie może przekraczać 100 znaków'),
  slug: z
    .string()
    .min(2, 'Slug musi mieć co najmniej 2 znaki')
    .max(100, 'Slug nie może przekraczać 100 znaków')
    .refine((slug) => isValidSlug(slug), {
      message: 'Slug może zawierać tylko małe litery, cyfry i myślniki',
    }),
  description: z
    .string()
    .max(500, 'Opis nie może przekraczać 500 znaków')
    .optional(),
  color: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, 'Nieprawidłowy kolor (format: #RRGGBB)')
    .default('#ef4444'),
  icon: z.string().max(50, 'Nazwa ikony nie może przekraczać 50 znaków').optional(),
  order: z.coerce.number().int().min(0).default(0),
});

export const UpdateBlogCategorySchema = CreateBlogCategorySchema
  .partial()
  .extend({
    id: z.string().uuid('Nieprawidłowe ID kategorii'),
  })
  .refine(
    (data) => {
      const fieldsToUpdate = Object.keys(data).filter((key) => key !== 'id');
      return fieldsToUpdate.length > 0;
    },
    { message: 'Musisz zaktualizować przynajmniej jedno pole' }
  );

export const DeleteBlogCategorySchema = z.object({
  id: z.string().uuid('Nieprawidłowe ID kategorii'),
});

// Blog tag schemas
export const CreateBlogTagSchema = z.object({
  name: z
    .string()
    .min(2, 'Nazwa musi mieć co najmniej 2 znaki')
    .max(50, 'Nazwa nie może przekraczać 50 znaków'),
  slug: z
    .string()
    .min(2, 'Slug musi mieć co najmniej 2 znaki')
    .max(50, 'Slug nie może przekraczać 50 znaków')
    .refine((slug) => isValidSlug(slug), {
      message: 'Slug może zawierać tylko małe litery, cyfry i myślniki',
    }),
});

export const UpdateBlogTagSchema = CreateBlogTagSchema.partial().extend({
  id: z.string().uuid('Nieprawidłowe ID tagu'),
});

export const DeleteBlogTagSchema = z.object({
  id: z.string().uuid('Nieprawidłowe ID tagu'),
});

// Blog like schemas
export const LikeBlogPostSchema = z.object({
  postId: z.string().uuid('Nieprawidłowe ID posta'),
});

export const UnlikeBlogPostSchema = z.object({
  postId: z.string().uuid('Nieprawidłowe ID posta'),
});

// Custom category schemas
export const CreateCustomCategorySchema = z.object({
  categoryName: z
    .string()
    .min(1, "Nazwa kategorii jest wymagana")
    .max(100, "Nazwa kategorii nie może być dłuższa niż 100 znaków")
    .trim(),
});

export const UpdateCategoryQuestionsSchema = z.object({
  categoryId: z.string().uuid("Nieprawidłowy identyfikator kategorii"),
  questionIds: z.array(z.string()).min(1, "Kategoria musi zawierać przynajmniej jedno pytanie"),
});

export const DeleteCustomCategorySchema = z.object({
  categoryId: z.string().uuid("Nieprawidłowy identyfikator kategorii"),
});

export const AddQuestionToCategorySchema = z.object({
  categoryId: z.string().uuid("Nieprawidłowy identyfikator kategorii"),
  questionId: z.string().min(1, "Identyfikator pytania jest wymagany"),
});

export const UpdateCategoryNameSchema = z.object({
  categoryId: z.string().uuid("Nieprawidłowy identyfikator kategorii"),
  categoryName: z
    .string()
    .min(1, "Nazwa kategorii jest wymagana")
    .max(100, "Nazwa kategorii nie może być dłuższa niż 100 znaków")
    .trim(),
});

// Type exports
export type CreateBlogPostInput = z.infer<typeof CreateBlogPostSchema>;
export type UpdateBlogPostInput = z.infer<typeof UpdateBlogPostSchema>;
export type DeleteBlogPostInput = z.infer<typeof DeleteBlogPostSchema>;
export type PublishBlogPostInput = z.infer<typeof PublishBlogPostSchema>;
export type CreateBlogCategoryInput = z.infer<typeof CreateBlogCategorySchema>;
export type UpdateBlogCategoryInput = z.infer<typeof UpdateBlogCategorySchema>;
export type DeleteBlogCategoryInput = z.infer<typeof DeleteBlogCategorySchema>;
export type CreateBlogTagInput = z.infer<typeof CreateBlogTagSchema>;
export type UpdateBlogTagInput = z.infer<typeof UpdateBlogTagSchema>;
export type DeleteBlogTagInput = z.infer<typeof DeleteBlogTagSchema>;
export type LikeBlogPostInput = z.infer<typeof LikeBlogPostSchema>;
export type UnlikeBlogPostInput = z.infer<typeof UnlikeBlogPostSchema>;

/**
 * RAG (Retrieval Augmented Generation) validation schemas
 */

// User-facing RAG query schema
const RagQueryBaseSchema = z.object({
  question: z
    .string()
    .min(2, "Pytanie musi mieć min. 2 znaki")
    .max(500, "Pytanie zbyt długie (max 500 znaków)"),
  // Subject alone, sent when the question is prose a cell composed for the user
  // to read. Drives retrieval; the question still drives the answer.
  searchTopic: z.string().max(300).optional(),
  // Set by the chip palette. A selected command is a mode, so the name never has
  // to be recovered from the question text.
  command: z.enum(TOOL_COMMAND_NAMES as [string, ...string[]]).optional(),
  // The item count for commands that produce countable output. Bounds per
  // command are enforced by resolveCommandCount; this only rejects nonsense.
  commandCount: z.coerce
    .number("Podaj liczbę")
    .int("Liczba musi być całkowita")
    .min(1, "Minimum to 1")
    .max(100, "Maksimum to 100")
    .optional(),
  recentMessages: z
    .array(
      z
        .object({
          role: z.enum(["user", "assistant"]),
          text: z.string().min(1).max(RAG_RECENT_CONTEXT_TEXT_LENGTH),
        })
        .strict()
    )
    .max(RAG_RECENT_CONTEXT_MESSAGES)
    .optional(),
});

export const RagQuerySchema = z.union([
  RagQueryBaseSchema.extend({
    cellId: z.string().min(1, 'ID komórki jest wymagane'),
    practiceContext: z.never().optional(),
  }),
  RagQueryBaseSchema.extend({
    cellId: z.never().optional(),
    practiceContext: PracticeReferenceSchema,
  }),
])

export const TutorIntentClassificationSchema = z
  .object({
    intent: z.enum(["self_state", "medical_question", "ambiguous"]),
    confidence: z.number().min(0).max(1),
  })
  .strict();

// Admin: Create File Search Store
export const CreateStoreSchema = z.object({
  displayName: z
    .string()
    .min(3, "Nazwa musi mieć min. 3 znaki")
    .max(100, "Nazwa nie może przekraczać 100 znaków"),
});

// Admin: Test RAG query
export const TestRagQuerySchema = z.object({
  question: z
    .string()
    .min(5, "Pytanie musi mieć min. 5 znaków")
    .max(500, "Pytanie zbyt długie (max 500 znaków)"),
  storeName: z.string().optional(),
});

// Type exports
export type RagQueryInput = z.infer<typeof RagQuerySchema>;
export type CreateStoreInput = z.infer<typeof CreateStoreSchema>;
export type TestRagQueryInput = z.infer<typeof TestRagQuerySchema>;

// Mind maps
const CategorySchema = z.enum(CATEGORIES as unknown as [string, ...string[]]);
const TopicTypeSchema = z.enum(TOPIC_TYPES as unknown as [string, ...string[]]);
const MasteryLevelSchema = z.enum(["unseen", "learning", "mastered"]);

const MindMapNodeMetadataSchema = z
  .object({
    notes: z.string().max(2000),
    tags: z.array(z.string().min(1).max(40)).max(3),
    quizCount: z.number().int().min(0),
    masteryLevel: MasteryLevelSchema,
    examTopicId: z.string(),
    category: CategorySchema,
    topicType: TopicTypeSchema,
  })
  .partial();

export const MindMapNodeSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1).max(80),
  parentId: z.string().nullable(),
  depth: z.number().int().min(0).max(MAX_DEPTH),
  collapsed: z.boolean().optional(),
  get children() {
    return z.array(MindMapNodeSchema).max(MAX_CHILDREN);
  },
  metadata: MindMapNodeMetadataSchema.optional(),
});

export const GenerateMindMapSchema = z.object({
  topic: z
    .string()
    .trim()
    .min(2, "Temat musi mieć co najmniej 2 znaki.")
    .max(120, "Temat nie może być dłuższy niż 120 znaków."),
  subjectId: z.string().trim().optional(),
});

export type GenerateMindMapInput = z.infer<typeof GenerateMindMapSchema>;

const PlanConceptInputSchema = z.object({
  categoryKey: z.string().max(100).trim().optional().nullable(),
  procedureId: z.string().uuid().optional().nullable(),
  label: z
    .string()
    .min(2, "Nazwa zagadnienia musi mieć co najmniej 2 znaki.")
    .max(255, "Nazwa zagadnienia może mieć maksymalnie 255 znaków.")
    .trim(),
  source: z.enum(["category", "custom", "ai", "procedure"]).default("category"),
  targetMinutes: z.coerce
    .number()
    .int()
    .min(5, "Minimalny czas na zagadnienie to 5 minut.")
    .max(6000, "Maksymalny czas na zagadnienie to 6000 minut."),
});

// The form sends a bare YYYY-MM-DD, which coerces to midnight UTC. The plan is
// due at the END of that day, so a plan is editable on its due date — only
// dates whose end-of-day has already passed are rejected.
const DUE_DATE_GRACE_MS = 24 * 60 * 60 * 1000 - 1;
const PlanDueDateSchema = z.coerce
  .date({ message: "Podaj poprawną datę." })
  .refine((date) => date.getTime() + DUE_DATE_GRACE_MS > Date.now(), {
    message: "Termin nie może być w przeszłości.",
  });

export const CreatePlanSchema = z.object({
  courseSlug: z.string().min(1, "Wybierz kurs.").max(100).trim(),
  name: z
    .string()
    .min(3, "Nazwa planu musi mieć co najmniej 3 znaki.")
    .max(255, "Nazwa planu może mieć maksymalnie 255 znaków.")
    .trim(),
  goalType: z.enum(["exam", "custom"], {
    message: "Wybierz cel planu.",
  }),
  focusCategoryKey: z.string().max(100).trim().optional().nullable(),
  dueDate: PlanDueDateSchema,
  minutesPerDay: z.coerce
    .number()
    .int()
    .min(15, "Zaplanuj co najmniej 15 minut dziennie.")
    .max(480, "Maksymalnie 480 minut (8 godzin) dziennie."),
  studyDays: z
    .array(z.number().int().min(1).max(7))
    .min(1, "Wybierz co najmniej jeden dzień nauki w tygodniu.")
    .max(7),
  concepts: z
    .array(PlanConceptInputSchema)
    .min(1, "Dodaj co najmniej jedno zagadnienie do planu.")
    .max(60, "Plan może mieć maksymalnie 60 zagadnień."),
});

export const UpdatePlanSchema = z.object({
  planId: z.string().min(1, "Brak identyfikatora planu.").trim(),
  name: z
    .string()
    .min(3, "Nazwa planu musi mieć co najmniej 3 znaki.")
    .max(255, "Nazwa planu może mieć maksymalnie 255 znaków.")
    .trim(),
  dueDate: PlanDueDateSchema,
  minutesPerDay: z.coerce
    .number()
    .int()
    .min(15, "Zaplanuj co najmniej 15 minut dziennie.")
    .max(480, "Maksymalnie 480 minut (8 godzin) dziennie."),
  studyDays: z
    .array(z.number().int().min(1).max(7))
    .min(1, "Wybierz co najmniej jeden dzień nauki w tygodniu.")
    .max(7),
});

export const PlanIdSchema = z.object({
  planId: z.string().min(1, "Brak identyfikatora planu.").trim(),
});

export const ConceptIdSchema = z.object({
  conceptId: z.string().min(1, "Brak identyfikatora zagadnienia.").trim(),
});

export const AddConceptSchema = z.object({
  planId: z.string().min(1, "Brak identyfikatora planu.").trim(),
  label: z
    .string()
    .min(2, "Nazwa zagadnienia musi mieć co najmniej 2 znaki.")
    .max(255, "Nazwa zagadnienia może mieć maksymalnie 255 znaków.")
    .trim(),
  categoryKey: z.string().max(100).trim().optional().nullable(),
  targetMinutes: z.coerce
    .number()
    .int()
    .min(5, "Minimalny czas na zagadnienie to 5 minut.")
    .max(6000, "Maksymalny czas na zagadnienie to 6000 minut."),
});

export const LogStudySchema = z.object({
  minutes: z.coerce
    .number()
    .int()
    .min(1, "Zapisz co najmniej 1 minutę nauki.")
    .max(600, "Maksymalnie 600 minut na jeden wpis."),
  note: z
    .string()
    .max(500, "Notatka może mieć maksymalnie 500 znaków.")
    .trim()
    .optional(),
  conceptId: z.string().trim().optional().nullable(),
});

// --- Diagnozy i Interwencje (pielegniarstwo) ---

const DiagnozaStringGroupSchema = z.object({
  label: z.string().min(1),
  items: z.array(z.string().min(1)).min(1),
});

/** Book sections render either as a flat list or as labelled sub-groups. */
export const StringListOrGroupedSchema = z.union([
  z.array(z.string().min(1)),
  z.object({
    type: z.literal("grouped"),
    groups: z.array(DiagnozaStringGroupSchema).min(1),
  }),
]);

/** Reserved for the future Egzamin mode; unused by the fill-out flow. */
const DiagnozaPracticeStepSchema = z.object({
  field: z.string().min(1),
  prompt: z.string().min(1),
  type: z.enum(["single-choice", "multi-choice"]),
  correct: z.union([z.string(), z.array(z.string())]).optional(),
  correctRef: z.string().optional(),
  distractors: z.array(z.string()).optional(),
});

export const DiagnozaSchema = z.object({
  id: z.uuid(),
  chapter: z.object({
    number: z.string().min(1),
    // Some chapters in the source lack a title; UI falls back to the number.
    title: z.string().default(""),
  }),
  section: z.string().min(1),
  slug: z
    .string()
    .min(1)
    .regex(/^[a-z0-9-]+$/, "Slug może zawierać tylko małe litery, cyfry i myślniki."),
  title: z.string().min(1),
  definicja: z.string().min(1),
  cechyCharakteryzujace: StringListOrGroupedSchema,
  czynnikiEtiologiczne: z.object({
    patofizjologiczne: z.array(z.string().min(1)),
    zwiazaneZLeczeniem: z.array(z.string().min(1)),
    sytuacyjne: z.array(z.string().min(1)),
    rozwojowe: z.array(z.string().min(1)),
  }),
  kryteriaRozpoznawania: z.object({
    subiektywne: StringListOrGroupedSchema,
    obiektywne: StringListOrGroupedSchema,
  }),
  opisPrzypadku: z.string().min(1),
  diagnozaPielegniarska: z.string().min(1),
  celeOpieki: z.array(z.string().min(1)).min(1),
  interwencje: z
    .array(
      z.object({
        interwencja: z.string().min(1),
        // Optional: some interventions (e.g. "Ocena efektywności…") have no
        // separate book rationale; empty means no teaching payload is shown.
        uzasadnienie: z.string().default(""),
        // Egzamin v2: where on the mannequin the intervention is performed;
        // interventions without it are simply not graded for execution.
        exam: z
          .object({
            bodyZone: z.enum(BODY_ZONES),
            equipment: z.array(z.string()).optional(),
          })
          .optional(),
      })
    )
    .min(1),
  oczekiwaneWyniki: z.string().min(1),
  practice: z
    .object({
      note: z.string().optional(),
      steps: z.array(DiagnozaPracticeStepSchema).optional(),
    })
    .optional(),
});

/** Container shape of data/diagnozy.json, validated by scripts/seed-diagnozy.ts. */
export const DiagnozyFileSchema = z.object({
  schemaVersion: z.literal(1),
  diagnozy: z.array(DiagnozaSchema).min(1),
});

export const MarkDiagnozaCompletedSchema = z.object({
  slug: z
    .string()
    .min(1, "Brak identyfikatora diagnozy.")
    .regex(/^[a-z0-9-]+$/, "Nieprawidłowy identyfikator diagnozy.")
    .trim(),
});

export const DIAGNOZY_EXAM_FIELDS = [
  "diagnoza",
  "cele",
  "interwencje",
  "ocena",
] as const;

export const SubmitDiagnozyExamSchema = z.object({
  slug: z
    .string()
    .min(1, "Brak identyfikatora diagnozy.")
    .regex(/^[a-z0-9-]+$/, "Nieprawidłowy identyfikator diagnozy."),
  answers: z.object({
    diagnoza: z.array(z.string()).max(1),
    cele: z.array(z.string()).max(30),
    interwencje: z.array(z.string()).max(50),
    ocena: z.array(z.string()).max(1),
  }),
  zones: z.record(z.string(), z.enum(BODY_ZONES)).optional(),
  timeSpent: z.coerce.number().min(0, "Nieprawidłowy czas").max(24 * 60 * 60),
});
export const StripeReportMonthSchema = z.object({
  month: z.string({ error: 'Wybierz miesiąc.' })
    .regex(/^20\d{2}-(0[1-9]|1[0-2])$/, 'Nieprawidłowy miesiąc.')
    .refine((month) => month <= getPreviousStripeReportMonth(), 'Wybierz zakończony miesiąc.'),
})

export const StripeReportDownloadSchema = StripeReportMonthSchema.extend({
  fingerprint: z.string().regex(/^[a-f0-9]{64}$/),
})

export const SendStripeReportEmailSchema = StripeReportDownloadSchema.extend({
  recipient: z.string({ error: 'Podaj adres odbiorcy.' })
    .trim()
    .email('Nieprawidłowy adres e-mail.'),
})
