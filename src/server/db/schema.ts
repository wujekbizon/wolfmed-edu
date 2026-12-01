import {
  pgTableCreator,
  timestamp,
  varchar,
  jsonb,
  integer,
  uuid,
  index,
  serial,
  text,
  pgEnum,
  boolean,
  real,
  uniqueIndex
} from "drizzle-orm/pg-core"
import { relations, sql } from "drizzle-orm"
import type { PracticeItem, PracticeView } from '@/types/learningPracticeTypes'
import type { OpenQuestionData, OpenQuestionMeta } from '@/types/openQuestionTypes'
import type { TestSessionMode, TestSessionProgress, TestSessionQuestionIds } from '@/types/testTypes'
import type { Diagnoza } from "@/types/diagnozyTypes"
import type { SourceRef } from "@/types/retrievalTypes"
import type {
  CheckoutOrderStatus,
  CheckoutPurchaseModel,
  EntitlementSourceType,
  PaymentDisputeStatus,
  PaymentOffer,
  PaymentOfferKey,
  PaymentRefundStatus,
} from "@/types/paymentTypes"

interface TestMeta {
  course: string;
  category: string;
}

export const createTable = pgTableCreator((name) => `wolfmed_${name}`)

export const currencyEnum = pgEnum("currency", ["pln", "usd", "eur"])

export const users = createTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: varchar("userId", { length: 256 }).notNull().unique(),
    testLimit: integer("testLimit").default(0),
    createdAt: timestamp("createdAt").defaultNow(),
    motto: varchar("motto").default("").notNull(),
    supporter: boolean("supporter").default(false).notNull(),
    username: varchar("username", { length: 256 }).default("").notNull(),
    updatedAt: timestamp("updatedAt"),
    testsAttempted: integer("tests_attempted").default(0).notNull(),
    totalScore: integer("total_score").default(0).notNull(),
    totalQuestions: integer("total_questions").default(0).notNull(),
    stripeCustomerId: varchar("stripeCustomerId", { length: 256 }).unique(),
  },
  (table) => [
    index("usersUsername").on(table.username),
    index("usersUserId").on(table.userId),
  ]
)

export const checkoutOrders = createTable("stripe_checkout_orders", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: varchar("user_id", { length: 256 }),
  offerKey: varchar("offer_key", { length: 100 }).$type<PaymentOfferKey>().notNull(),
  courseSlug: varchar("course_slug", { length: 100 })
    .$type<PaymentOffer["courseSlug"]>()
    .notNull(),
  accessTier: varchar("access_tier", { length: 50 })
    .$type<PaymentOffer["accessTier"]>()
    .notNull(),
  stripePriceId: varchar("stripe_price_id", { length: 256 }).notNull(),
  amountTotal: integer("amount_total").notNull(),
  currency: currencyEnum("currency").notNull(),
  purchaseModel: varchar("purchase_model", { length: 32 })
    .$type<CheckoutPurchaseModel>()
    .default("lifetime")
    .notNull(),
  status: varchar("status", { length: 32 })
    .$type<CheckoutOrderStatus>()
    .default("CREATING")
    .notNull(),
  deduplicationKey: varchar("deduplication_key", { length: 512 }),
  stripeSessionId: varchar("stripe_session_id", { length: 256 }),
  stripeCustomerId: varchar("stripe_customer_id", { length: 256 }),
  ownerDeletedAt: timestamp("owner_deleted_at"),
  cleanupAfter: timestamp("cleanup_after"),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("checkout_orders_active_dedup_uq").on(table.deduplicationKey),
  uniqueIndex("checkout_orders_session_id_uq").on(table.stripeSessionId),
  index("checkout_orders_user_id_idx").on(table.userId),
  index("checkout_orders_status_idx").on(table.status),
  index("checkout_orders_expires_at_idx").on(table.expiresAt),
  index("checkout_orders_cleanup_after_idx").on(table.cleanupAfter),
])

export const payments = createTable("stripe_payments", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: varchar("userId", { length: 256 }),
  orderId: uuid("order_id").references(() => checkoutOrders.id),
  offerKey: varchar("offer_key", { length: 100 }).$type<PaymentOfferKey>(),
  accessTier: varchar("access_tier", { length: 50 }),
  amountTotal: integer("amountTotal").notNull(),
  currency: currencyEnum("currency"),
  customerEmail: varchar("customerEmail", { length: 256 }),
  paymentStatus: varchar("paymentStatus", { length: 50 }).notNull(),
  courseSlug: varchar("courseSlug", { length: 100 }),
  stripeCustomerId: varchar("stripeCustomerId", { length: 256 }),
  sessionId: varchar("sessionId", { length: 256 }),
  paymentIntentId: varchar("paymentIntentId", { length: 256 }),
  chargeId: varchar("charge_id", { length: 256 }),
  invoiceId: varchar("invoice_id", { length: 256 }),
  subscriptionId: varchar("subscription_id", { length: 256 }),
  amountRefunded: integer("amount_refunded").default(0).notNull(),
  refundStatus: varchar("refund_status", { length: 32 })
    .$type<PaymentRefundStatus>()
    .default("none")
    .notNull(),
  disputeStatus: varchar("dispute_status", { length: 32 })
    .$type<PaymentDisputeStatus>()
    .default("none")
    .notNull(),
  retentionUntil: timestamp("retention_until"),
  pseudonymizedAt: timestamp("pseudonymized_at"),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("stripe_payments_session_id_uq").on(table.sessionId),
  uniqueIndex("stripe_payments_intent_id_uq").on(table.paymentIntentId),
  uniqueIndex("stripe_payments_charge_id_uq").on(table.chargeId),
  uniqueIndex("stripe_payments_invoice_id_uq").on(table.invoiceId),
  index("stripe_payments_user_id_idx").on(table.userId),
  index("stripe_payments_status_idx").on(table.paymentStatus),
  index("stripe_payments_created_at_idx").on(table.createdAt),
  index("stripe_payments_customer_id_idx").on(table.stripeCustomerId),
  index("stripe_payments_subscription_id_idx").on(table.subscriptionId),
  index("stripe_payments_retention_until_idx").on(table.retentionUntil),
])

export const subscriptions = createTable("stripe_subscriptions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: varchar("userId", { length: 256 }),
  sessionId: varchar("sessionId", { length: 256 }),
  orderId: uuid("order_id").references(() => checkoutOrders.id),
  offerKey: varchar("offer_key", { length: 100 }).$type<PaymentOfferKey>(),
  amountTotal: integer("amountTotal").notNull(),
  currency: currencyEnum("currency"),
  customerId: varchar("customerId", { length: 256 }).notNull(),
  customerEmail: varchar("customerEmail", { length: 256 }),
  invoiceId: varchar("invoiceId", { length: 256 }),
  paymentStatus: varchar("paymentStatus", { length: 50 }).notNull(),
  subscriptionId: varchar("subscriptionId", { length: 256 }).notNull(),
  courseSlug: varchar("courseSlug", { length: 100 })
    .$type<PaymentOffer["courseSlug"]>(),
  accessTier: varchar("access_tier", { length: 50 })
    .$type<PaymentOffer["accessTier"]>(),
  priceId: varchar("price_id", { length: 256 }),
  status: varchar("status", { length: 50 }).notNull().default("incomplete"),
  currentPeriodStart: timestamp("current_period_start"),
  currentPeriodEnd: timestamp("current_period_end"),
  scheduleId: varchar("schedule_id", { length: 256 }),
  pendingOfferKey: varchar("pending_offer_key", { length: 100 })
    .$type<PaymentOfferKey>(),
  pendingAccessTier: varchar("pending_access_tier", { length: 50 })
    .$type<PaymentOffer["accessTier"]>(),
  pendingPriceId: varchar("pending_price_id", { length: 256 }),
  pendingChangeAt: timestamp("pending_change_at"),
  cancelAtPeriodEnd: boolean("cancel_at_period_end").notNull().default(false),
  cancelAt: timestamp("cancel_at"),
  canceledAt: timestamp("canceled_at"),
  endedAt: timestamp("ended_at"),
  ownerDeletedAt: timestamp("owner_deleted_at"),
  cleanupAfter: timestamp("cleanup_after"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("stripe_subscriptions_subscription_id_uq").on(table.subscriptionId),
  uniqueIndex("stripe_subscriptions_session_id_uq").on(table.sessionId),
  uniqueIndex("stripe_subscriptions_schedule_id_uq").on(table.scheduleId),
  index("stripe_subscriptions_user_id_idx").on(table.userId),
  index("stripe_subscriptions_user_course_idx").on(table.userId, table.courseSlug),
  index("stripe_subscriptions_customer_id_idx").on(table.customerId),
  index("stripe_subscriptions_status_idx").on(table.status),
  index("stripe_subscriptions_cleanup_after_idx").on(table.cleanupAfter),
])

export const processedEvents = createTable("processed_events", {
  id: uuid("id").primaryKey().defaultRandom(),
  eventId: varchar("eventId", { length: 256 }).notNull().unique(),
  userId: varchar("userId", { length: 256 }),
  eventType: varchar("event_type", { length: 100 }),
  stripeObjectId: varchar("stripe_object_id", { length: 256 }),
  orderId: uuid("order_id").references(() => checkoutOrders.id),
  paymentId: uuid("payment_id").references(() => payments.id),
  subscriptionRecordId: uuid("subscription_record_id").references(() => subscriptions.id),
  ownerDeletedAt: timestamp("owner_deleted_at"),
  cleanupAfter: timestamp("cleanup_after"),
  processedAt: timestamp("processedAt").defaultNow(),
}, (table) => [
  index("processed_events_cleanup_after_idx").on(table.cleanupAfter),
])

export const completedTestes = createTable(
  "completed_tests",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: varchar("userId", { length: 256 })
      .notNull()
      .references(() => users.userId, { onDelete: "cascade" }),
    sessionId: uuid("sessionId") 
      .references(() => testSessions.id, { onDelete: "cascade" }),
    testResult: jsonb("testResult").default([]),
    score: integer("score").notNull(),
    completedAt: timestamp("completedAt").notNull().defaultNow(),
  },
  (table) => [
    index("completed_tests_user_id_idx").on(table.userId),
    index("completed_tests_session_id_idx").on(table.sessionId),
    index("completed_tests_completed_at_idx").on(table.completedAt),
    index("completed_tests_user_date_idx").on(table.userId, table.completedAt),
  ]
)

export const testSessions = createTable(
  "test_sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: varchar("userId", { length: 256 })
      .notNull()
      .references(() => users.userId, { onDelete: "cascade" }),
    category: varchar("category", { length: 128 }).notNull(),
    numberOfQuestions: integer("numberOfQuestions").notNull(),
    durationMinutes: integer("durationMinutes").notNull(),
    startedAt: timestamp("startedAt").notNull().defaultNow(),
    expiresAt: timestamp("expiresAt").notNull(),
    finishedAt: timestamp("finishedAt"),
    lastActivityAt: timestamp("lastActivityAt").defaultNow().notNull(), 
    status: varchar("status", { length: 32 })
      .$type<"ACTIVE" | "EXPIRED" | "COMPLETED" | "CANCELLED">()
      .notNull()
      .default("ACTIVE"),
    mode: varchar("mode", { length: 16 }).$type<TestSessionMode>().notNull().default('EXAM'),
    progress: jsonb('progress').$type<TestSessionProgress>().notNull().default({}),
    questionIds: jsonb('questionIds').$type<TestSessionQuestionIds>().notNull().default([]),
    meta: jsonb("meta").default({}),
  },
  (table) => [
    index("test_sessions_user_status_idx").on(table.userId, table.status),
  ]
);

export const tests = createTable("tests", {
  id: uuid("id").primaryKey().defaultRandom(),
  meta: jsonb("meta").$type<TestMeta>().notNull(),
  data: jsonb("data").notNull(),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt"),
})

export const openQuestions = createTable('open_questions', {
  id: uuid('id').primaryKey().defaultRandom(),
  meta: jsonb('meta').$type<OpenQuestionMeta>().notNull(),
  data: jsonb('data').$type<OpenQuestionData>().notNull(),
  createdAt: timestamp('createdAt').defaultNow().notNull(),
  updatedAt: timestamp('updatedAt').defaultNow().notNull(),
}, (table) => [
  uniqueIndex('open_questions_course_category_number_uq').on(
    sql`(${table.meta}->>'course')`,
    sql`(${table.meta}->>'category')`,
    sql`((${table.meta}->>'number')::integer)`,
  ),
])

export const learningPracticeSessions = createTable('learning_practice_sessions', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: varchar('userId', { length: 256 }).notNull()
    .references(() => users.userId, { onDelete: 'cascade' }),
  category: varchar('category', { length: 256 }).notNull(),
  items: jsonb('items').$type<PracticeItem[]>().notNull(),
  summary: jsonb('summary').$type<PracticeView['summary']>().notNull()
    .default(sql`'{"unassisted":0,"assisted":0,"revealed":0,"skipped":0,"invalid":0}'::jsonb`),
  activeIndex: integer('activeIndex').notNull().default(0),
  version: integer('version').notNull().default(0),
  status: varchar('status', { length: 32 })
    .$type<'active' | 'completed' | 'abandoned'>().notNull().default('active'),
  policyVersion: varchar('policyVersion', { length: 64 }).notNull(),
  catalogVersion: varchar('catalogVersion', { length: 64 }).notNull(),
  experimentArm: varchar('experimentArm', { length: 32 }).notNull().default('rules'),
  startedAt: timestamp('startedAt').notNull().defaultNow(),
  finishedAt: timestamp('finishedAt'),
}, (table) => [
  index('practice_user_category_idx').on(table.userId, table.category),
  uniqueIndex('practice_active_idx').on(table.userId, table.category)
    .where(sql`${table.status} = 'active'`),
])

export const learningPracticeItems = createTable('learning_practice_items', {
  id: uuid('id').primaryKey().defaultRandom(),
  sessionId: uuid('sessionId').notNull()
    .references(() => learningPracticeSessions.id, { onDelete: 'cascade' }),
  questionId: uuid('questionId').notNull(),
  position: integer('position').notNull(),
  item: jsonb('item').$type<PracticeItem>().notNull(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
}, (table) => [
  uniqueIndex('practice_item_question_idx').on(table.sessionId, table.questionId),
  uniqueIndex('practice_item_position_idx').on(table.sessionId, table.position),
])

export const learningPracticeEvents = createTable('learning_practice_events', {
  id: uuid('id').primaryKey().defaultRandom(),
  sessionId: uuid('sessionId').notNull()
    .references(() => learningPracticeSessions.id, { onDelete: 'cascade' }),
  eventId: uuid('eventId').notNull(),
  ordinal: integer('ordinal').notNull(),
  type: varchar('type', { length: 64 }).notNull(),
  questionId: uuid('questionId'),
  questionRevision: varchar('questionRevision', { length: 64 }),
  payload: jsonb('payload').$type<Record<string, unknown>>().notNull(),
  response: jsonb('response').$type<PracticeView>().notNull(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
}, (table) => [
  uniqueIndex('practice_event_id_idx').on(table.sessionId, table.eventId),
  uniqueIndex('practice_event_ordinal_idx').on(table.sessionId, table.ordinal),
])

export const userCustomTests = createTable(
  "user_custom_tests",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: varchar("userId", { length: 256 })
      .notNull()
      .references(() => users.userId, { onDelete: "cascade" }),
    meta: jsonb("meta").$type<TestMeta>().notNull(),
    data: jsonb("data").notNull(),
    createdAt: timestamp("createdAt").defaultNow(),
    updatedAt: timestamp("updatedAt"),
  },
  (userCustomTests) => ({
    userIdIdx: index("user_custom_tests_userId_idx").on(userCustomTests.userId),
    metaIdx: index("user_custom_tests_meta_idx").on(userCustomTests.meta),
  })
)

export const userCustomCategories = createTable(
  "user_custom_categories",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: varchar("userId", { length: 256 })
      .notNull()
      .references(() => users.userId, { onDelete: "cascade" }),
    categoryName: varchar("categoryName", { length: 255 }).notNull(),
    // Real curriculum subject this custom category maps to (e.g. "farmakologia").
    // Drives planner learning-curve attribution; null = not linked / not counted.
    linkedCategory: varchar("linkedCategory", { length: 255 }),
    questionIds: jsonb("questionIds").$type<string[]>().notNull().default([]),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().notNull(),
  },
  (userCustomCategories) => ({
    userIdIdx: index("user_custom_categories_userId_idx").on(userCustomCategories.userId),
  })
)

// Single procedures table for all courses. `data.meta` mirrors course/category;
// the columns are the query-side source of truth. Seeded from data/procedures.json
// (scripts/seed-procedures.ts) with stable ids and slugs.
export const procedures = createTable(
  "procedures",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    course: varchar("course", { length: 100 })
      .notNull()
      .default("opiekun-medyczny"),
    slug: varchar("slug", { length: 256 }).notNull().default(""),
    data: jsonb("data").notNull(),
    createdAt: timestamp("createdAt").defaultNow(),
    updatedAt: timestamp("updatedAt"),
  },
  (table) => [
    index("procedures_course_idx").on(table.course),
    index("procedures_course_slug_idx").on(table.course, table.slug),
  ]
)

export const customersMessages = createTable("messages", {
  id: serial("id").primaryKey(),
  email: text("email").notNull(),
  message: text("message").notNull(),
  isRead: boolean("isRead").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt"),
})

// Blog status enum
export const blogStatusEnum = pgEnum('blog_status', [
  'draft',
  'published',
  'archived',
])

// Blog categories table
export const blogCategories = createTable(
  'blog_categories',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    name: varchar('name', { length: 100 }).notNull().unique(),
    slug: varchar('slug', { length: 100 }).notNull().unique(),
    description: text('description'),
    color: varchar('color', { length: 7 }).default('#ef4444'), // Red medical theme
    icon: varchar('icon', { length: 50 }),
    order: integer('order').default(0),
    createdAt: timestamp('createdAt').defaultNow().notNull(),
  },
  (table) => [
    index('blog_categories_slug_idx').on(table.slug),
  ]
)

// Blog tags table
export const blogTags = createTable(
  'blog_tags',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    name: varchar('name', { length: 50 }).notNull().unique(),
    slug: varchar('slug', { length: 50 }).notNull().unique(),
    createdAt: timestamp('createdAt').defaultNow().notNull(),
  },
  (table) => [
    index('blog_tags_slug_idx').on(table.slug),
  ]
)

// Enhanced blog posts table
export const blogPosts = createTable(
  'blog_posts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    title: varchar('title', { length: 256 }).notNull(),
    slug: varchar('slug', { length: 256 }).notNull().unique(),
    excerpt: text('excerpt').notNull(),
    content: text('content').notNull(),
    coverImage: varchar('coverImage', { length: 512 }),
    categoryId: uuid('categoryId').references(() => blogCategories.id, {
      onDelete: 'set null',
    }),
    authorId: varchar('authorId', { length: 256 }).notNull(),
    authorName: varchar('authorName', { length: 256 }).notNull(),
    status: blogStatusEnum('status').notNull().default('draft'),
    publishedAt: timestamp('publishedAt'),
    metaTitle: varchar('metaTitle', { length: 256 }),
    metaDescription: text('metaDescription'),
    metaKeywords: text('metaKeywords'),
    viewCount: integer('viewCount').default(0).notNull(),
    readingTime: integer('readingTime'),
    date: varchar('date', { length: 64 }),
    createdAt: timestamp('createdAt').defaultNow().notNull(),
    updatedAt: timestamp('updatedAt').defaultNow().notNull(),
  },
  (table) => [
    index('blog_posts_slug_idx').on(table.slug),
    index('blog_posts_category_idx').on(table.categoryId),
    index('blog_posts_author_idx').on(table.authorId),
    index('blog_posts_status_idx').on(table.status),
    index('blog_posts_published_at_idx').on(table.publishedAt),
  ]
)

export const blogPostTags = createTable(
  'blog_post_tags',
  {
    postId: uuid('postId')
      .notNull()
      .references(() => blogPosts.id, { onDelete: 'cascade' }),
    tagId: uuid('tagId')
      .notNull()
      .references(() => blogTags.id, { onDelete: 'cascade' }),
  },
  (table) => [
    index('blog_post_tags_pk').on(table.postId, table.tagId),
    index('blog_post_tags_post_idx').on(table.postId),
    index('blog_post_tags_tag_idx').on(table.tagId),
  ]
)

export const blogLikes = createTable(
  'blog_likes',
  {
    userId: varchar('userId', { length: 256 })
      .notNull()
      .references(() => users.userId, { onDelete: 'cascade' }),
    postId: uuid('postId')
      .notNull()
      .references(() => blogPosts.id, { onDelete: 'cascade' }),
    createdAt: timestamp('createdAt').defaultNow().notNull(),
  },
  (table) => [
    index('blog_likes_pk').on(table.userId, table.postId),
    index('blog_likes_post_idx').on(table.postId),
  ]
)

export const forumPosts = createTable(
  "forum_posts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: varchar("title", { length: 256 }).notNull(),
    content: text("content").notNull(),
    authorId: varchar("authorId", { length: 256 })
      .notNull()
      .references(() => users.userId, { onDelete: "cascade" }),
    authorName: varchar("authorName", { length: 256 }).notNull(),
    authorRole: varchar("authorRole", { length: 32 }).default("user").notNull(),
    readonly: boolean("readonly").default(false).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().notNull(),
  },
  (table) => [
    index("forum_posts_author_id_idx").on(table.authorId),
    index("forum_posts_created_at_idx").on(table.createdAt),
    index("forum_posts_author_role_created_at_idx").on(
      table.authorRole,
      table.createdAt
    ),
  ]
)

export const forumReadState = createTable("forum_read_state", {
  userId: varchar("userId", { length: 256 })
    .primaryKey()
    .references(() => users.userId, { onDelete: "cascade" }),
  lastSeenPostsAt: timestamp("lastSeenPostsAt").defaultNow().notNull(),
  lastSeenCommentsAt: timestamp("lastSeenCommentsAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
})

export const forumComments = createTable(
  "forum_comments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    content: text("content").notNull(),
    postId: uuid("postId")
      .notNull()
      .references(() => forumPosts.id, { onDelete: "cascade" }),
    authorId: varchar("authorId", { length: 256 })
      .notNull()
      .references(() => users.userId, { onDelete: "cascade" }),
    authorName: varchar("authorName", { length: 256 }).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => [
    index("forum_comments_post_id_idx").on(table.postId),
    index("forum_comments_author_id_idx").on(table.authorId),
    index("forum_comments_created_at_idx").on(table.createdAt),
  ]
)

export const forumPostsRelations = relations(forumPosts, ({ many }) => ({
  comments: many(forumComments),
}))

export const forumCommentsRelations = relations(forumComments, ({ one }) => ({
  post: one(forumPosts, {
    fields: [forumComments.postId],
    references: [forumPosts.id],
  }),
}))

// Blog relations
export const blogPostsRelations = relations(blogPosts, ({ one, many }) => ({
  category: one(blogCategories, {
    fields: [blogPosts.categoryId],
    references: [blogCategories.id],
  }),
  tags: many(blogPostTags),
  likes: many(blogLikes),
}))

export const blogCategoriesRelations = relations(blogCategories, ({ many }) => ({
  posts: many(blogPosts),
}))

export const blogTagsRelations = relations(blogTags, ({ many }) => ({
  posts: many(blogPostTags),
}))

export const blogPostTagsRelations = relations(blogPostTags, ({ one }) => ({
  post: one(blogPosts, {
    fields: [blogPostTags.postId],
    references: [blogPosts.id],
  }),
  tag: one(blogTags, {
    fields: [blogPostTags.tagId],
    references: [blogTags.id],
  }),
}))

export const blogLikesRelations = relations(blogLikes, ({ one }) => ({
  post: one(blogPosts, {
    fields: [blogLikes.postId],
    references: [blogPosts.id],
  }),
}))

export const testimonials = createTable(
  'testimonials',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: varchar('userId', {length:256})
      .notNull()
      .references(() => users.userId, {onDelete: 'cascade'}),
    content: text('content').notNull(),
    rating: real('rating').default(5).notNull(),
    visible:boolean('visible').default(true).notNull(),
    createdAt: timestamp('createdAt').defaultNow().notNull(),
    updatedAt: timestamp('updatedAt').defaultNow().notNull(),
  },
  (table) => [
    index('testimonials_user_id_idx').on(table.userId),
    index('testimonials_created_at_idx').on(table.createdAt),
  ]
)

export const testimonialsRelations = relations(testimonials, ({one}) => ({
  author: one(users, {
    fields:[testimonials.userId],
    references: [users.userId],
    relationName: 'testimonialsAuthor'
  })
}))

export const usersRelations = relations(users, ({many}) => (
  {
    testimonials: many(testimonials, { relationName: 'testimonialsAuthor'})
  }
))

export const notes = createTable(
  "notes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: varchar("userId", { length: 256 })
      .notNull()
      .references(() => users.userId, { onDelete: "cascade" }),
    title: varchar("title", { length: 256 }).notNull(),
    content: jsonb("content").notNull(),
    plainText: text("plain_text"),
    excerpt: text("excerpt").default(""),
    category: varchar("category", { length: 128 }).notNull(),
    tags: jsonb("tags").default([]),
    pinned: boolean("pinned").default(false).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().notNull(),
  },
  (table) => [
    index("notes_user_id_idx").on(table.userId),
    index("notes_category_idx").on(table.category),
    index("notes_pinned_idx").on(table.pinned),
    index("notes_created_at_idx").on(table.createdAt),
  ]
)

export const writtenWorks = createTable(
  "written_works",
  {
    id: uuid("id").primaryKey(),
    userId: varchar("userId", { length: 256 })
      .notNull()
      .references(() => users.userId, { onDelete: "cascade" }),
    title: varchar("title", { length: 300 }).notNull(),
    course: varchar("course", { length: 80 }).notNull(),
    kind: varchar("kind", { length: 32 }).notNull(),
    content: jsonb("content").notNull(),
    sources: jsonb("sources").$type<SourceRef[]>().default([]).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().notNull(),
  },
  (table) => [index("written_works_user_updated_idx").on(table.userId, table.updatedAt)],
)

export const userCellsList = createTable(
  "user_cells_list",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: varchar("userId", { length: 256 })
      .notNull()
      .references(() => users.userId, { onDelete: "cascade" }),
    cells: jsonb("cells").notNull(),
    order: jsonb("order").notNull(),
    version: integer("version").default(0).notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("user_cells_list_user_id_uq").on(table.userId),
  ]
)

export const flashcardSourceEnum = pgEnum("flashcard_source", ["ai", "manual", "note"])

export const flashcardDecks = createTable(
  "flashcard_decks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: varchar("userId", { length: 256 })
      .notNull()
      .references(() => users.userId, { onDelete: "cascade" }),
    name: varchar("name", { length: 256 }).notNull(),
    sourceType: flashcardSourceEnum("sourceType").notNull().default("manual"),
    sourceRef: varchar("sourceRef", { length: 256 }),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().notNull(),
  },
  (table) => [
    index("flashcard_decks_user_id_idx").on(table.userId),
    uniqueIndex("flashcard_decks_user_source_ref_uq").on(
      table.userId,
      table.sourceRef
    ),
  ]
)

export const flashcards = createTable(
  "flashcards",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    deckId: uuid("deckId")
      .notNull()
      .references(() => flashcardDecks.id, { onDelete: "cascade" }),
    questionText: text("questionText").notNull(),
    answerText: text("answerText").notNull(),
    position: integer("position").notNull().default(0),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().notNull(),
  },
  (table) => [
    index("flashcards_deck_id_idx").on(table.deckId),
    index("flashcards_deck_id_position_idx").on(table.deckId, table.position),
  ]
)

export const flashcardDecksRelations = relations(flashcardDecks, ({ one, many }) => ({
  user: one(users, {
    fields: [flashcardDecks.userId],
    references: [users.userId],
  }),
  cards: many(flashcards),
}))

export const flashcardsRelations = relations(flashcards, ({ one }) => ({
  deck: one(flashcardDecks, {
    fields: [flashcards.deckId],
    references: [flashcardDecks.id],
  }),
}))

export const materials = createTable(
  "materials",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: varchar("userId", { length: 256 })
      .notNull()
      .references(() => users.userId, { onDelete: "cascade" }),
    title: varchar("title", { length: 256 }).notNull(),
    key: varchar("key", { length: 256 }).notNull().unique(),
    url: text("url").notNull(),
    type: varchar("type", { length: 64 }).notNull(),
    category: varchar("category", { length: 128 }).notNull(),
    size: integer("size").notNull(),
    // Text read out of the file once, at upload. Everything downstream reads
    // this instead of re-downloading and base64-encoding the file per request.
    extractedText: text("extracted_text"),
    // pending | indexed | unindexable | failed. A material the sweep can never
    // read (video, and anything else with no text layer) is marked terminal
    // rather than retried forever.
    indexStatus: varchar("index_status", { length: 32 }).notNull().default("pending"),
    indexedAt: timestamp("indexed_at", { withTimezone: true }),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().notNull(),
  },
  (table) => [
    index("materials_user_id_idx").on(table.userId),
    index("materials_category_idx").on(table.category),
    index("materials_type_idx").on(table.type),
    // Drives the backstop sweep, which only looks at material still waiting.
    index("materials_index_status_idx").on(table.indexStatus),
  ]
);

export const materialsRelations = relations(materials, ({ one }) => ({
  user: one(users, {
    fields: [materials.userId],
    references: [users.userId],
  }),
}));

export const userLimits = createTable(
  "user_limits", 
  {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: varchar("userId", { length: 256 })
    .notNull()
    .references(() => users.userId, { onDelete: "cascade" })
    .unique(),
  storageLimit: integer("storage_limit").notNull().default(20_000_000),
  storageUsed: integer("storage_used").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    index("user_limits_user_id_idx").on(table.userId),
  ]
);

export const userLimitsRelations = relations(userLimits, ({ one }) => ({
  user: one(users, {
    fields: [userLimits.userId],
    references: [users.userId],
  }),
}));

// Multi-Course System
export const courses = createTable(
  "courses",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: varchar("slug", { length: 100 }).notNull().unique(),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description"),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("courses_slug_idx").on(table.slug),
    index("courses_is_active_idx").on(table.isActive),
  ]
);

export const courseEnrollments = createTable(
  "course_enrollments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: varchar("userId", { length: 256 })
      .notNull()
      .references(() => users.userId, { onDelete: "cascade" }),
    courseSlug: varchar("course_slug", { length: 100 }).notNull(),
    accessTier: varchar("access_tier", { length: 50 }).default("basic").notNull(),
    sourceType: varchar("source_type", { length: 50 }).$type<EntitlementSourceType>(),
    sourceId: varchar("source_id", { length: 256 }),
    isActive: boolean("is_active").default(true).notNull(),
    enrolledAt: timestamp("enrolled_at").defaultNow().notNull(),
    startsAt: timestamp("starts_at"),
    expiresAt: timestamp("expires_at"),
    revokedAt: timestamp("revoked_at"),
  },
  (table) => [
    uniqueIndex("enrollments_source_uq").on(table.sourceType, table.sourceId),
    index("enrollments_user_id_idx").on(table.userId),
    index("enrollments_course_slug_idx").on(table.courseSlug),
    index("enrollments_is_active_idx").on(table.isActive),
    index("enrollments_user_course_idx").on(table.userId, table.courseSlug),
  ]
);

export const courseEnrollmentsRelations = relations(courseEnrollments, ({ one }) => ({
  user: one(users, {
    fields: [courseEnrollments.userId],
    references: [users.userId],
  }),
  course: one(courses, {
    fields: [courseEnrollments.courseSlug],
    references: [courses.slug],
  }),
}));

export const challengeCompletions = createTable(
  "challenge_completions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: varchar("userId", { length: 256 })
      .notNull()
      .references(() => users.userId, { onDelete: "cascade" }),
    procedureId: varchar("procedureId", { length: 256 }).notNull(),
    challengeType: varchar("challengeType", { length: 64 }).notNull(),
    score: integer("score").notNull(),
    timeSpent: integer("timeSpent").notNull(),
    attempts: integer("attempts").notNull().default(1),
    passed: boolean("passed").notNull().default(false),
    completedAt: timestamp("completedAt").defaultNow().notNull(),
  },
  (table) => [
    index("challenge_completions_user_procedure_idx").on(table.userId, table.procedureId),
    index("challenge_completions_user_id_idx").on(table.userId),
    index("challenge_completions_procedure_id_idx").on(table.procedureId),
  ]
);

export const challengeCompletionsRelations = relations(challengeCompletions, ({ one }) => ({
  user: one(users, {
    fields: [challengeCompletions.userId],
    references: [users.userId],
  }),
}));

export const procedureBadges = createTable(
  "procedure_badges",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: varchar("userId", { length: 256 })
      .notNull()
      .references(() => users.userId, { onDelete: "cascade" }),
    procedureId: varchar("procedureId", { length: 256 }).notNull(),
    procedureName: varchar("procedureName", { length: 256 }).notNull(),
    badgeImageUrl: text("badgeImageUrl").notNull().default("/images/badge-placeholder.png"),
    earnedAt: timestamp("earnedAt").defaultNow().notNull(),
  },
  (table) => [
    index("procedure_badges_user_id_idx").on(table.userId),
    index("procedure_badges_procedure_id_idx").on(table.procedureId),
    index("procedure_badges_earned_at_idx").on(table.earnedAt),
  ]
);

export const procedureBadgesRelations = relations(procedureBadges, ({ one }) => ({
  user: one(users, {
    fields: [procedureBadges.userId],
    references: [users.userId],
  }),
}));

// RAG Configuration
export const ragConfig = createTable("rag_config", {
  id: uuid("id").primaryKey().defaultRandom(),
  storeName: text("store_name").notNull().unique(),
  storeDisplayName: text("store_display_name"),
  // What the corpus is actually running on, so the app never has to guess.
  // deploymentMode: 'SPANNER' | 'SERVERLESS'; embeddingModel e.g. gemini-embedding-001.
  deploymentMode: text("deployment_mode"),
  embeddingModel: text("embedding_model"),
  corpusId: text("corpus_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Type exports
export type UserCustomTest = typeof userCustomTests.$inferSelect
export type NewUserCustomTest = typeof userCustomTests.$inferInsert
export type UserCustomCategory = typeof userCustomCategories.$inferSelect
export type NewUserCustomCategory = typeof userCustomCategories.$inferInsert

// Lectures
export const lectures = createTable(
  "lectures",
  {
    id:          uuid("id").primaryKey().defaultRandom(),
    userId:      varchar("userId", { length: 256 })
      .notNull()
      .references(() => users.userId, { onDelete: "cascade" }),
    title:       varchar("title", { length: 256 }).notNull(),
    contentHash: varchar("contentHash", { length: 64 }).notNull(),
    audioKey:    varchar("audioKey", { length: 256 }).notNull(),
    audioUrl:    text("audioUrl").notNull(),
    size:        integer("size").notNull().default(0),
    scriptText:  text("scriptText").notNull(),
    duration:    integer("duration"),
    createdAt:   timestamp("createdAt").defaultNow().notNull(),
    updatedAt:   timestamp("updatedAt").defaultNow().notNull(),
  },
  (table) => [
    index("lectures_user_id_idx").on(table.userId),
    index("lectures_content_hash_idx").on(table.userId, table.contentHash),
  ]
)

export type Lecture = typeof lectures.$inferSelect
export type NewLecture = typeof lectures.$inferInsert

// AI-generated practical exams
export const generatedPracticalExams = createTable(
  "generated_practical_exams",
  {
    id:        uuid("id").primaryKey().defaultRandom(),
    userId:    varchar("userId", { length: 256 })
      .notNull()
      .references(() => users.userId, { onDelete: "cascade" }),
    examJson:  jsonb("examJson").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => [
    index("generated_practical_exams_user_id_idx").on(table.userId),
  ]
)

export type GeneratedPracticalExam = typeof generatedPracticalExams.$inferSelect
export type NewGeneratedPracticalExam = typeof generatedPracticalExams.$inferInsert

export const generatedQuizzes = createTable(
  "generated_quizzes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: varchar("userId", { length: 256 })
      .notNull()
      .references(() => users.userId, { onDelete: "cascade" }),
    procedureId: varchar("procedureId", { length: 256 }).notNull(),
    challengeType: varchar("challengeType", { length: 32 }).notNull(),
    quizJson: jsonb("quizJson").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => [
    index("generated_quizzes_user_id_idx").on(table.userId),
    index("generated_quizzes_user_proc_type_idx").on(
      table.userId,
      table.procedureId,
      table.challengeType
    ),
  ]
)

export type GeneratedQuizRow = typeof generatedQuizzes.$inferSelect
export type NewGeneratedQuizRow = typeof generatedQuizzes.$inferInsert

export const learningPlans = createTable(
  "learning_plans",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: varchar("userId", { length: 256 })
      .notNull()
      .references(() => users.userId, { onDelete: "cascade" }),
    courseSlug: varchar("courseSlug", { length: 100 }).notNull(),
    name: varchar("name", { length: 255 }).notNull(),
    goalType: varchar("goalType", { length: 30 }).notNull().default("custom"),
    focusCategoryKey: varchar("focusCategoryKey", { length: 100 }),
    dueDate: timestamp("dueDate").notNull(),
    minutesPerDay: integer("minutesPerDay").notNull(),
    studyDays: jsonb("studyDays").$type<number[]>().notNull(),
    status: varchar("status", { length: 20 }).notNull().default("active"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().notNull(),
  },
  (table) => [
    index("learning_plans_user_id_idx").on(table.userId),
    index("learning_plans_user_status_idx").on(table.userId, table.status),
  ]
)

export const learningPlanConcepts = createTable(
  "learning_plan_concepts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    planId: uuid("planId")
      .notNull()
      .references(() => learningPlans.id, { onDelete: "cascade" }),
    userId: varchar("userId", { length: 256 })
      .notNull()
      .references(() => users.userId, { onDelete: "cascade" }),
    categoryKey: varchar("categoryKey", { length: 100 }),
    procedureId: varchar("procedureId", { length: 256 }),
    label: varchar("label", { length: 255 }).notNull(),
    source: varchar("source", { length: 20 }).notNull().default("category"),
    targetMinutes: integer("targetMinutes").notNull().default(60),
    sortOrder: integer("sortOrder").notNull().default(0),
    completedAt: timestamp("completedAt"),
  },
  (table) => [
    index("learning_plan_concepts_plan_id_idx").on(table.planId),
    index("learning_plan_concepts_user_id_idx").on(table.userId),
  ]
)

export const studyLogs = createTable(
  "study_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: varchar("userId", { length: 256 })
      .notNull()
      .references(() => users.userId, { onDelete: "cascade" }),
    planId: uuid("planId").references(() => learningPlans.id, {
      onDelete: "cascade",
    }),
    conceptId: uuid("conceptId").references(() => learningPlanConcepts.id, {
      onDelete: "set null",
    }),
    categoryKey: varchar("categoryKey", { length: 128 }),
    procedureId: varchar("procedureId", { length: 256 }),
    studyDate: timestamp("studyDate").defaultNow().notNull(),
    minutes: integer("minutes").notNull(),
    note: varchar("note", { length: 500 }),
    source: varchar("source", { length: 20 }).notNull().default("manual"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => [
    index("study_logs_user_id_idx").on(table.userId),
    index("study_logs_user_date_idx").on(table.userId, table.studyDate),
    index("study_logs_plan_id_idx").on(table.planId),
  ]
)

export const learningPlansRelations = relations(learningPlans, ({ many }) => ({
  concepts: many(learningPlanConcepts),
  studyLogs: many(studyLogs),
}))

export const learningPlanConceptsRelations = relations(
  learningPlanConcepts,
  ({ one }) => ({
    plan: one(learningPlans, {
      fields: [learningPlanConcepts.planId],
      references: [learningPlans.id],
    }),
  })
)

export const studyLogsRelations = relations(studyLogs, ({ one }) => ({
  plan: one(learningPlans, {
    fields: [studyLogs.planId],
    references: [learningPlans.id],
  }),
}))

export type LearningPlanRow = typeof learningPlans.$inferSelect
export type NewLearningPlanRow = typeof learningPlans.$inferInsert
export type LearningPlanConceptRow = typeof learningPlanConcepts.$inferSelect
export type NewLearningPlanConceptRow = typeof learningPlanConcepts.$inferInsert
export type StudyLogRow = typeof studyLogs.$inferSelect
export type NewStudyLogRow = typeof studyLogs.$inferInsert

export const diagnozy = createTable(
  "diagnozy",
  {
    id: uuid("id").primaryKey(),
    course: varchar("course", { length: 100 })
      .notNull()
      .default("pielegniarstwo"),
    slug: varchar("slug", { length: 256 }).notNull(),
    section: varchar("section", { length: 16 }).notNull(),
    chapterNumber: varchar("chapterNumber", { length: 8 }).notNull(),
    chapterTitle: varchar("chapterTitle", { length: 256 }).notNull(),
    title: varchar("title", { length: 256 }).notNull(),
    data: jsonb("data").$type<Diagnoza>().notNull(),
    createdAt: timestamp("createdAt").defaultNow(),
    updatedAt: timestamp("updatedAt"),
  },
  (table) => [
    index("diagnozy_course_idx").on(table.course),
    index("diagnozy_slug_idx").on(table.slug),
  ]
)

export const diagnozyProgress = createTable(
  "diagnozy_progress",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: varchar("userId", { length: 256 })
      .notNull()
      .references(() => users.userId, { onDelete: "cascade" }),
    diagnozaSlug: varchar("diagnozaSlug", { length: 256 }).notNull(),
    completedAt: timestamp("completedAt").defaultNow().notNull(),
  },
  (table) => [
    index("diagnozy_progress_user_idx").on(table.userId),
    uniqueIndex("diagnozy_progress_user_slug_uq").on(
      table.userId,
      table.diagnozaSlug
    ),
  ]
)

export const diagnozyProgressRelations = relations(diagnozyProgress, ({ one }) => ({
  user: one(users, {
    fields: [diagnozyProgress.userId],
    references: [users.userId],
  }),
}))

export const diagnozyExamAttempts = createTable(
  "diagnozy_exam_attempts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: varchar("userId", { length: 256 })
      .notNull()
      .references(() => users.userId, { onDelete: "cascade" }),
    diagnozaSlug: varchar("diagnozaSlug", { length: 256 }).notNull(),
    score: integer("score").notNull(),
    stepScores: jsonb("stepScores").notNull(),
    timeSpent: integer("timeSpent").notNull(),
    passed: boolean("passed").notNull().default(false),
    completedAt: timestamp("completedAt").defaultNow().notNull(),
  },
  (table) => [
    index("diagnozy_exam_attempts_user_idx").on(table.userId),
    index("diagnozy_exam_attempts_user_slug_idx").on(
      table.userId,
      table.diagnozaSlug
    ),
  ]
)

export const diagnozyExamAttemptsRelations = relations(diagnozyExamAttempts, ({ one }) => ({
  user: one(users, {
    fields: [diagnozyExamAttempts.userId],
    references: [users.userId],
  }),
}))

// ── Memory layer (see src/server/memory/) ──────────────────────────────────
// Re-exported so drizzle-kit (schema entry point) and the ORM client pick up
// the wolfmed_mem_* tables. Requires the "vector" and "pg_trgm" extensions —
// run scripts/setup-memory-extensions.ts before the first db:push.
export * from "./memory-schema"

// Personal library: chunks of a student's own notes and materials. Same "vector"
// and "pg_trgm" extension requirement as the memory tables.
export * from "./library-schema"
export * from './jev-schema'
export * from './wolfek-metrics-schema'
