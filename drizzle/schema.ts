import { pgTable, index, foreignKey, uuid, text, timestamp, check, integer, boolean, unique, jsonb, uniqueIndex, date, smallint, real, bigserial, primaryKey, pgEnum } from "drizzle-orm/pg-core"
import type { EventSpeaker, EventPerk, EventPartner } from "../src/lib/entreprise-sections"
import { sql } from "drizzle-orm"

export const appRole = pgEnum("app_role", ['admin', 'moderator', 'user', 'owner'])
export const eventFamily = pgEnum("event_family", ['mariage', 'entreprise', 'anniversaire', 'bapteme', 'inauguration', 'hommage', 'autres'])
export const offerTier = pgEnum("offer_tier", ['standard', 'premium'])


export const pageViews = pgTable("page_views", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	eventId: uuid("event_id").notNull(),
	referrer: text(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("page_views_event_id_idx").using("btree", table.eventId.asc().nullsLast().op("timestamptz_ops"), table.createdAt.desc().nullsFirst().op("timestamptz_ops")),
	foreignKey({
			columns: [table.eventId],
			foreignColumns: [events.id],
			name: "page_views_event_id_fkey"
		}).onDelete("cascade"),
]);

export const supportMessages = pgTable("support_messages", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	ticketId: uuid("ticket_id").notNull(),
	authorId: uuid("author_id").notNull(),
	authorRole: text("author_role").notNull(),
	body: text().notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("support_messages_ticket_idx").using("btree", table.ticketId.asc().nullsLast().op("timestamptz_ops"), table.createdAt.asc().nullsLast().op("timestamptz_ops")),
	foreignKey({
			columns: [table.ticketId],
			foreignColumns: [supportTickets.id],
			name: "support_messages_ticket_id_fkey"
		}).onDelete("cascade"),
	check("support_messages_author_role_check", sql`author_role = ANY (ARRAY['user'::text, 'admin'::text])`),
]);

export const storySteps = pgTable("story_steps", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	eventId: uuid("event_id").notNull(),
	year: text(),
	title: text().default("").notNull(),
	text: text(),
	photoUrl: text("photo_url"),
	sortOrder: integer("sort_order").default(0).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("story_steps_event_idx").using("btree", table.eventId.asc().nullsLast().op("int4_ops"), table.sortOrder.asc().nullsLast().op("int4_ops")),
	foreignKey({
			columns: [table.eventId],
			foreignColumns: [events.id],
			name: "story_steps_event_id_fkey"
		}).onDelete("cascade"),
]);

export const guestbookMessages = pgTable("guestbook_messages", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	eventId: uuid("event_id").notNull(),
	authorName: text("author_name").notNull(),
	authorRelation: text("author_relation"),
	message: text().notNull(),
	colorIndex: integer("color_index").default(0).notNull(),
	isApproved: boolean("is_approved").default(true).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	isFavorite: boolean("is_favorite").default(false).notNull(),
	isPrivate: boolean("is_private").default(false).notNull(),
	likes: integer().default(0).notNull(),
}, (table) => [
	index("idx_guestbook_event").using("btree", table.eventId.asc().nullsLast().op("timestamptz_ops"), table.createdAt.desc().nullsFirst().op("timestamptz_ops")),
	foreignKey({
			columns: [table.eventId],
			foreignColumns: [events.id],
			name: "guestbook_messages_event_id_fkey"
		}).onDelete("cascade"),
]);

export const suppressedEmails = pgTable("suppressed_emails", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	email: text().notNull(),
	reason: text().notNull(),
	metadata: jsonb(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	unique("suppressed_emails_email_key").on(table.email),
	check("suppressed_emails_reason_check", sql`reason = ANY (ARRAY['unsubscribe'::text, 'bounce'::text, 'complaint'::text])`),
]);

export const userRoles = pgTable("user_roles", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	userId: uuid("user_id").notNull(),
	role: appRole().notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	unique("user_roles_user_id_role_key").on(table.role, table.userId),
]);

export const rsvps = pgTable("rsvps", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	eventId: uuid("event_id").notNull(),
	ceremonyId: uuid("ceremony_id"),
	guestName: text("guest_name").notNull(),
	guestPhone: text("guest_phone"),
	guestEmail: text("guest_email"),
	attending: boolean().notNull(),
	companions: integer().default(0).notNull(),
	message: text(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	guestType: text("guest_type"),
	dietaryNotes: text("dietary_notes"),
	guestId: uuid("guest_id"),
}, (table) => [
	index("rsvps_ceremony_id_idx").using("btree", table.ceremonyId.asc().nullsLast().op("uuid_ops")),
	index("rsvps_event_idx").using("btree", table.eventId.asc().nullsLast().op("uuid_ops")),
	index("rsvps_guest_id_idx").using("btree", table.guestId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.ceremonyId],
			foreignColumns: [ceremonies.id],
			name: "rsvps_ceremony_id_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.eventId],
			foreignColumns: [events.id],
			name: "rsvps_event_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.guestId],
			foreignColumns: [guests.id],
			name: "rsvps_guest_id_fkey"
		}).onDelete("set null"),
]);

export const promoCodeRedemptions = pgTable("promo_code_redemptions", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	promoCodeId: uuid("promo_code_id").notNull(),
	code: text().notNull(),
	weddingId: uuid("wedding_id"),
	userId: uuid("user_id"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("promo_code_redemptions_code_id_idx").using("btree", table.promoCodeId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.promoCodeId],
			foreignColumns: [promoCodes.id],
			name: "promo_code_redemptions_promo_code_id_fkey"
		}).onDelete("cascade"),
]);

export const profiles = pgTable("profiles", {
	id: uuid().primaryKey().notNull(),
	email: text(),
	displayName: text("display_name"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	activeEventId: uuid("active_event_id"),
	userFirstName: text("user_first_name"),
	emailNotifications: boolean("email_notifications").default(true).notNull(),
	dailySummary: boolean("daily_summary").default(true).notNull(),
	deletionRequestedAt: timestamp("deletion_requested_at", { withTimezone: true, mode: 'string' }),
	userLastName: text("user_last_name"),
	welcomeEmailSentAt: timestamp("welcome_email_sent_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	index("profiles_active_event_id_idx").using("btree", table.activeEventId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.activeEventId],
			foreignColumns: [events.id],
			name: "profiles_active_event_id_fkey"
		}).onDelete("set null"),
]);

export const notifications = pgTable("notifications", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	userId: uuid("user_id").notNull(),
	eventId: uuid("event_id"),
	type: text().notNull(),
	title: text().notNull(),
	body: text(),
	data: jsonb().default({}).notNull(),
	readAt: timestamp("read_at", { withTimezone: true, mode: 'string' }),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("idx_notifications_user_created").using("btree", table.userId.asc().nullsLast().op("uuid_ops"), table.createdAt.desc().nullsFirst().op("timestamptz_ops")),
	index("idx_notifications_user_unread").using("btree", table.userId.asc().nullsLast().op("uuid_ops")).where(sql`(read_at IS NULL)`),
	index("notifications_event_id_idx").using("btree", table.eventId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.eventId],
			foreignColumns: [events.id],
			name: "notifications_event_id_fkey"
		}).onDelete("cascade"),
]);

export const guests = pgTable("guests", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	eventId: uuid("event_id").notNull(),
	name: text().notNull(),
	phone: text(),
	email: text(),
	groupName: text("group_name").default(""),
	guestType: text("guest_type").default('autre').notNull(),
	allowedPlusOnes: integer("allowed_plus_ones").default(0).notNull(),
	companionNames: text("companion_names"),
	source: text().default('manuel').notNull(),
	ceremonyIds: uuid("ceremony_ids").array().default(sql`'{}'::uuid[]`).notNull(),
	rsvps: jsonb().default([]).notNull(),
	message: text(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	inviteToken: text("invite_token").default(sql`encode(gen_random_bytes(8), 'hex'::text)`).notNull(),
	tableId: uuid("table_id"),
	arrivedAt: timestamp("arrived_at", { withTimezone: true, mode: 'string' }),
	respondedAt: timestamp("responded_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	index("guests_event_idx").using("btree", table.eventId.asc().nullsLast().op("uuid_ops")),
	index("guests_table_id_idx").using("btree", table.tableId.asc().nullsLast().op("uuid_ops")),
	uniqueIndex("guests_invite_token_key").using("btree", table.inviteToken.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.eventId],
			foreignColumns: [events.id],
			name: "guests_event_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.tableId],
			foreignColumns: [seatingTables.id],
			name: "guests_table_id_fkey"
		}).onDelete("set null"),
]);

export const emailUnsubscribeTokens = pgTable("email_unsubscribe_tokens", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	token: text().notNull(),
	email: text().notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	usedAt: timestamp("used_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	unique("email_unsubscribe_tokens_email_key").on(table.email),
	unique("email_unsubscribe_tokens_token_key").on(table.token),
]);

export const siteBanners = pgTable("site_banners", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	message: text().notNull(),
	linkLabel: text("link_label"),
	linkHref: text("link_href"),
	variant: text().default('promo').notNull(),
	audience: text().default('tous').notNull(),
	isDismissible: boolean("is_dismissible").default(true).notNull(),
	isActive: boolean("is_active").default(false).notNull(),
	startsAt: timestamp("starts_at", { withTimezone: true, mode: 'string' }),
	endsAt: timestamp("ends_at", { withTimezone: true, mode: 'string' }),
	notes: text(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("idx_site_banners_active").using("btree", table.isActive.asc().nullsLast().op("timestamptz_ops"), table.updatedAt.desc().nullsFirst().op("timestamptz_ops")),
	check("site_banners_audience_check", sql`audience = ANY (ARRAY['tous'::text, 'visiteurs'::text, 'connectes'::text])`),
	check("site_banners_link_href_shape", sql`(link_href IS NULL) OR (link_href ~ '^(/|https://)'::text)`),
	check("site_banners_link_pair", sql`((link_label IS NULL) AND (link_href IS NULL)) OR ((btrim(COALESCE(link_label, ''::text)) <> ''::text) AND (btrim(COALESCE(link_href, ''::text)) <> ''::text))`),
	check("site_banners_message_not_blank", sql`btrim(message) <> ''::text`),
	check("site_banners_variant_check", sql`variant = ANY (ARRAY['promo'::text, 'info'::text, 'alerte'::text])`),
	check("site_banners_window", sql`(starts_at IS NULL) OR (ends_at IS NULL) OR (ends_at > starts_at)`),
]);

export const supportTickets = pgTable("support_tickets", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	userId: uuid("user_id").notNull(),
	subject: text().notNull(),
	category: text().default('general').notNull(),
	status: text().default('open').notNull(),
	priority: text().default('normal').notNull(),
	lastMessageAt: timestamp("last_message_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	userReadAt: timestamp("user_read_at", { withTimezone: true, mode: 'string' }),
	adminReadAt: timestamp("admin_read_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	index("support_tickets_last_message_idx").using("btree", table.lastMessageAt.desc().nullsFirst().op("timestamptz_ops")),
	index("support_tickets_status_idx").using("btree", table.status.asc().nullsLast().op("text_ops")),
	index("support_tickets_user_id_idx").using("btree", table.userId.asc().nullsLast().op("uuid_ops")),
	check("support_tickets_priority_check", sql`priority = ANY (ARRAY['low'::text, 'normal'::text, 'high'::text, 'urgent'::text])`),
	check("support_tickets_status_check", sql`status = ANY (ARRAY['open'::text, 'pending'::text, 'resolved'::text, 'closed'::text])`),
]);

export const emailAutomationLog = pgTable("email_automation_log", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	userId: uuid("user_id"),
	eventId: uuid("event_id"),
	triggerKey: text("trigger_key").notNull(),
	recipientEmail: text("recipient_email"),
	status: text().default('sent').notNull(),
	sentAt: timestamp("sent_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("email_automation_log_event_id_idx").using("btree", table.eventId.asc().nullsLast().op("uuid_ops")),
	index("idx_email_automation_log_trigger").using("btree", table.triggerKey.asc().nullsLast().op("text_ops")),
	uniqueIndex("idx_email_automation_log_unique").using("btree", sql`user_id`, sql`trigger_key`, sql`COALESCE(event_id, '00000000-0000-0000-0000-000000000000'::uuid)`),
	index("idx_email_automation_log_user").using("btree", table.userId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.eventId],
			foreignColumns: [events.id],
			name: "email_automation_log_event_id_fkey"
		}).onDelete("cascade"),
]);

export const ceremonies = pgTable("ceremonies", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	eventId: uuid("event_id").notNull(),
	type: text().notNull(),
	label: text().notNull(),
	name: text().notNull(),
	date: date(),
	timeStart: text("time_start"),
	timeEnd: text("time_end"),
	venue: text(),
	mapsUrl: text("maps_url"),
	dressCode: text("dress_code"),
	color: text(),
	capacity: integer(),
	notes: text(),
	program: jsonb().default([]).notNull(),
	status: text().default('brouillon').notNull(),
	publicSlug: text("public_slug").default("").notNull(),
	sortOrder: integer("sort_order").default(0).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("ceremonies_event_idx").using("btree", table.eventId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.eventId],
			foreignColumns: [events.id],
			name: "ceremonies_event_id_fkey"
		}).onDelete("cascade"),
]);

export const appSecrets = pgTable("app_secrets", {
	key: text().primaryKey().notNull(),
	valueHash: text("value_hash").notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
});

export const emailAutomations = pgTable("email_automations", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	triggerKey: text("trigger_key").notNull(),
	name: text().notNull(),
	description: text(),
	phase: text().default('acquisition').notNull(),
	delayValue: integer("delay_value").default(0).notNull(),
	delayUnit: text("delay_unit").default('hours').notNull(),
	subject: text().notNull(),
	bodyHtml: text("body_html").notNull(),
	ctaLabel: text("cta_label"),
	ctaUrlPattern: text("cta_url_pattern"),
	isActive: boolean("is_active").default(true).notNull(),
	maxSendsPerUser: integer("max_sends_per_user").default(1).notNull(),
	sortOrder: integer("sort_order").default(0).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	unique("email_automations_trigger_key_key").on(table.triggerKey),
	check("email_automations_delay_unit_check", sql`delay_unit = ANY (ARRAY['minutes'::text, 'hours'::text, 'days'::text])`),
]);

export const emailSendLog = pgTable("email_send_log", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	messageId: text("message_id"),
	templateName: text("template_name").notNull(),
	recipientEmail: text("recipient_email").notNull(),
	status: text().notNull(),
	errorMessage: text("error_message"),
	metadata: jsonb(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	check("email_send_log_status_check", sql`status = ANY (ARRAY['pending'::text, 'sent'::text, 'suppressed'::text, 'failed'::text, 'bounced'::text, 'complained'::text, 'dlq'::text])`),
]);

export const emailSendState = pgTable("email_send_state", {
	id: integer().default(1).primaryKey().notNull(),
	retryAfterUntil: timestamp("retry_after_until", { withTimezone: true, mode: 'string' }),
	batchSize: integer("batch_size").default(10).notNull(),
	sendDelayMs: integer("send_delay_ms").default(200).notNull(),
	authEmailTtlMinutes: integer("auth_email_ttl_minutes").default(15).notNull(),
	transactionalEmailTtlMinutes: integer("transactional_email_ttl_minutes").default(60).notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	check("email_send_state_id_check", sql`id = 1`),
]);

export const siteTestimonials = pgTable("site_testimonials", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	quote: text().notNull(),
	authorName: text("author_name").notNull(),
	authorDetail: text("author_detail"),
	photoUrl: text("photo_url"),
	rating: smallint().default(5).notNull(),
	sortOrder: integer("sort_order").default(0).notNull(),
	isPublished: boolean("is_published").default(true).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("idx_site_testimonials_order").using("btree", table.isPublished.asc().nullsLast().op("bool_ops"), table.sortOrder.asc().nullsLast().op("int4_ops")),
	check("site_testimonials_quote_check", sql`char_length(quote) BETWEEN 10 AND 400`),
	check("site_testimonials_author_check", sql`char_length(author_name) BETWEEN 1 AND 80`),
	check("site_testimonials_detail_check", sql`author_detail IS NULL OR char_length(author_detail) <= 80`),
	check("site_testimonials_rating_check", sql`rating BETWEEN 1 AND 5`),
	check("site_testimonials_photo_check", sql`photo_url IS NULL OR photo_url ~ '^(/|https://)'`),
]);

/** Interrupteurs de l'application, changés sans redéployer. */
export const appFlags = pgTable("app_flags", {
	key: text().primaryKey().notNull(),
	value: text().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
});

/** Invitations créées avant l'inscription, en attente de leur compte. */
export const creationDrafts = pgTable("creation_drafts", {
	id: uuid().primaryKey().notNull(),
	tokenHash: text("token_hash").notNull(),
	payload: jsonb(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	expiresAt: timestamp("expires_at", { withTimezone: true, mode: 'string' }).notNull(),
	claimedBy: uuid("claimed_by"),
	claimedEventId: uuid("claimed_event_id"),
	claimedAt: timestamp("claimed_at", { withTimezone: true, mode: 'string' }),
	claimedHash: text("claimed_hash"),
}, (table) => [
	index("idx_creation_drafts_expires").using("btree", table.expiresAt.asc().nullsLast().op("timestamptz_ops")),
	check("creation_drafts_payload_size", sql`payload IS NULL OR pg_column_size(payload) < 4096`),
]);

/** Nombre d'étapes franchies par jour dans la création sans compte. Anonyme. */
export const creationStepsDaily = pgTable("creation_steps_daily", {
	day: date().default(sql`CURRENT_DATE`).notNull(),
	step: text().notNull(),
	family: text().default("").notNull(),
	source: text().default("").notNull(),
	n: integer().default(0).notNull(),
}, (table) => [
	primaryKey({ columns: [table.day, table.step, table.family, table.source] }),
	check("creation_steps_daily_step_check", sql`step = ANY (ARRAY['started'::text, 'type'::text, 'details'::text, 'theme'::text, 'preview'::text, 'account'::text, 'saved'::text])`),
]);

export const blogPosts = pgTable("blog_posts", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	slug: text().notNull(),
	title: text().notNull(),
	excerpt: text(),
	content: text(),
	coverImageUrl: text("cover_image_url"),
	category: text().notNull(),
	authorName: text("author_name").default('L\'équipe MonInvit').notNull(),
	authorAvatarUrl: text("author_avatar_url"),
	readingTimeMinutes: integer("reading_time_minutes").default(5).notNull(),
	isFeatured: boolean("is_featured").default(false).notNull(),
	isPublished: boolean("is_published").default(false).notNull(),
	publishedAt: timestamp("published_at", { withTimezone: true, mode: 'string' }),
	seoTitle: text("seo_title"),
	seoDescription: text("seo_description"),
	showInBlog: boolean("show_in_blog").default(true).notNull(),
	showInGuide: boolean("show_in_guide").default(false).notNull(),
	guideTopic: text("guide_topic"),
	guidePath: text("guide_path"),
	guidePathOrder: integer("guide_path_order"),
	viewCount: integer("view_count").default(0).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("idx_blog_guide").using("btree", table.showInGuide.asc().nullsLast().op("bool_ops"), table.guidePath.asc().nullsLast().op("text_ops"), table.guidePathOrder.asc().nullsLast().op("int4_ops")),
	index("idx_blog_category").using("btree", table.category.asc().nullsLast().op("text_ops"), table.publishedAt.desc().nullsFirst().op("text_ops")),
	index("idx_blog_featured").using("btree", table.isFeatured.asc().nullsLast().op("bool_ops"), table.isPublished.asc().nullsLast().op("bool_ops")),
	unique("blog_posts_slug_key").on(table.slug),
	check("blog_posts_category_check", sql`category = ANY (ARRAY['traditions'::text, 'organisation'::text, 'style'::text, 'reception'::text, 'histoires'::text])`),
	check("blog_posts_guide_topic_check", sql`(guide_topic IS NULL) OR (guide_topic = ANY (ARRAY['budget'::text, 'invites'::text, 'jour-j'::text, 'mariage'::text, 'anniversaire'::text, 'bapteme'::text, 'entreprise'::text, 'hommage'::text, 'conseils'::text]))`),
	check("blog_posts_guide_path_check", sql`(guide_path IS NULL) OR (guide_path = ANY (ARRAY['mariage'::text, 'anniversaire'::text, 'entreprise'::text]))`),
	check("blog_posts_rubrique_check", sql`show_in_blog OR show_in_guide`),
]);

export const events = pgTable("events", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	ownerId: uuid("owner_id").notNull(),
	partner1Name: text("partner1_name").default("").notNull(),
	partner2Name: text("partner2_name").default("").notNull(),
	eventDate: date("event_date"),
	city: text().default('Abidjan'),
	introMessage: text("intro_message").default(""),
	coupleStory: text("couple_story"),
	heroImageUrl: text("hero_image_url"),
	templateId: text("template_id").default('terracotta').notNull(),
	theme: text().default('rose-elegance').notNull(),
	accent: text(),
	hashtag: text(),
	slug: text(),
	isPublished: boolean("is_published").default(false).notNull(),
	isLocked: boolean("is_locked").default(false).notNull(),
	publishedAt: timestamp("published_at", { withTimezone: true, mode: 'string' }),
	hasEnvelopeAnimation: boolean("has_envelope_animation").default(false).notNull(),
	onboardingStep: smallint("onboarding_step").default(0).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	contactName: text("contact_name"),
	contactPhone: text("contact_phone"),
	contactEmail: text("contact_email"),
	dressCodeNote: text("dress_code_note"),
	customInfoTitle: text("custom_info_title"),
	customInfoBody: text("custom_info_body"),
	caption: text(),
	countdownEnabled: boolean("countdown_enabled").default(true).notNull(),
	countdownUnits: text("countdown_units").array().default(sql`ARRAY['days'::text, 'hours'::text, 'minutes'::text, 'seconds'::text]`).notNull(),
	practicalInfoEnabled: boolean("practical_info_enabled").default(false).notNull(),
	practicalParking: text("practical_parking"),
	practicalAccommodation: text("practical_accommodation"),
	practicalContactName: text("practical_contact_name"),
	practicalContactPhone: text("practical_contact_phone"),
	countdownStyle: jsonb("countdown_style").default({}).notNull(),
	storyEnabled: boolean("story_enabled").default(true),
	storyTitle: text("story_title"),
	storyBody: text("story_body"),
	storyImages: text("story_images").array().default(sql`'{}'::text[]`),
	galleryEnabled: boolean("gallery_enabled").default(false),
	galleryTitle: text("gallery_title"),
	galleryImages: text("gallery_images").array().default(sql`'{}'::text[]`),
	storyStyle: jsonb("story_style").default({}).notNull(),
	shareTitle: text("share_title"),
	shareDescription: text("share_description"),
	shareImageUrl: text("share_image_url"),
	rsvpDeadline: date("rsvp_deadline"),
	dressCodeColors: text("dress_code_colors").array().default(sql`'{}'::text[]`).notNull(),
	registryEnabled: boolean("registry_enabled").default(false).notNull(),
	registryTitle: text("registry_title"),
	registryNote: text("registry_note"),
	registryStores: jsonb("registry_stores").default([]).notNull(),
	accentColor: text("accent_color"),
	backgroundBase: text("background_base"),
	hasOpeningEffect: boolean("has_opening_effect").default(false).notNull(),
	openingEffectSlug: text("opening_effect_slug"),
	dressCodeEnabled: boolean("dress_code_enabled").default(false),
	dressCodeTitle: text("dress_code_title"),
	dressCodeImages: jsonb("dress_code_images").default([]),
	dressCodeDisplay: text("dress_code_display").default('palette').notNull(),
	particleEffectSlug: text("particle_effect_slug"),
	particleIntensity: text("particle_intensity").default('normal'),
	particleSpeed: real("particle_speed").default(1),
	particleSize: text("particle_size").default('normal'),
	particleColorMode: text("particle_color_mode").default('auto'),
	particleTriggerOpen: boolean("particle_trigger_open").default(true),
	particleTriggerLoop: boolean("particle_trigger_loop").default(false),
	particleTriggerRsvp: boolean("particle_trigger_rsvp").default(true),
	galleryDisplay: text("gallery_display").default('grid'),
	musicSlug: text("music_slug"),
	musicEnabled: boolean("music_enabled").default(false).notNull(),
	textColor: text("text_color"),
	hasGuestbook: boolean("has_guestbook").default(false).notNull(),
	guestbookTitle: text("guestbook_title"),
	guestbookSubtitle: text("guestbook_subtitle"),
	guestbookPublic: boolean("guestbook_public").default(true).notNull(),
	guestbookModeration: boolean("guestbook_moderation").default(false).notNull(),
	guestbookNotifyEmail: boolean("guestbook_notify_email").default(true).notNull(),
	splashEnabled: boolean("splash_enabled").default(true).notNull(),
	splashBgMode: text("splash_bg_mode").default('theme').notNull(),
	splashBgColor: text("splash_bg_color"),
	splashBgImageUrl: text("splash_bg_image_url"),
	splashKicker: text("splash_kicker"),
	splashTapLabel: text("splash_tap_label"),
	splashShowDate: boolean("splash_show_date").default(true).notNull(),
	storyLayout: text("story_layout").default('left'),
	storyPhotoShape: text("story_photo_shape").default('rounded'),
	storySectionTitle: text("story_section_title").default('Notre Histoire'),
	themeBlockEnabled: boolean("theme_block_enabled").default(false).notNull(),
	themeBlockTitle: text("theme_block_title"),
	speakers: jsonb().$type<EventSpeaker[]>().default([]).notNull(),
	perks: jsonb().$type<EventPerk[]>().default([]).notNull(),
	partners: jsonb().$type<EventPartner[]>().default([]).notNull(),
	themeBlockBody: text("theme_block_body"),
	themeBlockImages: text("theme_block_images").array().default(sql`'{}'::text[]`).notNull(),
	themeBlockStyle: jsonb("theme_block_style").default({}).notNull(),
	themeBlockReference: text("theme_block_reference"),
	rsvpEnabled: boolean("rsvp_enabled").default(false).notNull(),
	rsvpQuota: integer("rsvp_quota"),
	rsvpQuotaBehavior: text("rsvp_quota_behavior").default('message').notNull(),
	paywallReachedAt: timestamp("paywall_reached_at", { withTimezone: true, mode: 'string' }),
	whatsappInviteTemplate: text("whatsapp_invite_template").default('Bonjour {prenom} 👋, vous êtes convié(e) au mariage de {noms_maries} le {date} ! Confirmez votre présence ici : {lien_rsvp}').notNull(),
	rsvpEverEnabled: boolean("rsvp_ever_enabled").default(false).notNull(),
	openingPageModel: text("opening_page_model").default('classique').notNull(),
	openingPageEffect: text("opening_page_effect").default('tap').notNull(),
	openingPageConfig: jsonb("opening_page_config").default({}).notNull(),
	practicalCustomFields: jsonb("practical_custom_fields").default([]).notNull(),
	customFontTitle: text("custom_font_title"),
	customFontBody: text("custom_font_body"),
	palette: text(),
	secondaryColor: text("secondary_color"),
	ornamentColor: text("ornament_color"),
	family: eventFamily().default('mariage').notNull(),
	tier: offerTier(),
	pricePaid: integer("price_paid"),
	priceGridSnapshot: jsonb("price_grid_snapshot"),
	onlineUntil: timestamp("online_until", { withTimezone: true, mode: 'string' }),
	rsvpMaxPersons: integer("rsvp_max_persons").default(4).notNull(),
	settings: jsonb().default({}).notNull(),
}, (table) => [
	unique("events_slug_key").on(table.slug),
	check("events_accent_color_check", sql`(accent_color IS NULL) OR (accent_color ~ '^#[0-9A-Fa-f]{6}$'::text)`),
	check("events_background_base_check", sql`(background_base IS NULL) OR (background_base = ANY (ARRAY['ivoire'::text, 'creme'::text, 'blanc'::text, 'gris'::text])) OR (background_base ~ '^#[0-9A-Fa-f]{6}$'::text)`),
	check("events_custom_font_body_allowed", sql`((custom_font_body IS NULL) OR (custom_font_body = ANY (ARRAY['nunito'::text, 'quicksand'::text, 'inter'::text, 'work-sans'::text, 'jost'::text, 'lato'::text])))`),
	check("events_custom_font_title_allowed", sql`((custom_font_title IS NULL) OR (custom_font_title = ANY (ARRAY['cormorant'::text, 'playfair'::text, 'marcellus'::text, 'eb-garamond'::text, 'cinzel'::text, 'prata'::text, 'amiri'::text])))`),
	check("events_opening_effect_slug_check", sql`(opening_effect_slug IS NULL) OR (opening_effect_slug = ANY (ARRAY['envelope-royal'::text, 'envelope-floral'::text, 'grand-portal'::text, 'cinema-curtain'::text, 'falling-petals'::text, 'book-open'::text]))`),
	check("events_opening_page_effect_check", sql`opening_page_effect = ANY (ARRAY['tap'::text, 'swipe_up'::text, 'swipe_down'::text])`),
	check("events_opening_page_model_check", sql`(opening_page_model = ANY (ARRAY['classique'::text, 'presse'::text, 'olive'::text, 'arche_floral'::text, 'romantique'::text, 'breaking_news'::text, 'editorial_date'::text, 'prenoms_xxl'::text, 'chiffres_geants'::text, 'save_the_date'::text, 'monogramme'::text])) OR (opening_page_model ~ '^o[0-9]{2}$'::text)`),
	check("events_ornament_color_check", sql`(ornament_color IS NULL) OR (ornament_color ~ '^#[0-9A-Fa-f]{6}$'::text)`),
	check("events_palette_check", sql`(palette IS NULL) OR (palette = ANY (ARRAY['ivoire-or'::text, 'rose-poudre'::text, 'bordeaux-creme'::text, 'sauge-lin'::text, 'terracotta-sable'::text, 'bleu-nuit-laiton'::text, 'indigo-wax'::text, 'nuit-cuivre'::text]))`),
	check("events_particle_color_mode_check", sql`particle_color_mode = ANY (ARRAY['auto'::text, 'bordeaux'::text, 'gold'::text, 'blush'::text, 'sage'::text, 'white'::text])`),
	check("events_particle_effect_slug_check", sql`(particle_effect_slug IS NULL) OR (particle_effect_slug = ANY (ARRAY['glitter'::text, 'flowers'::text, 'hearts'::text, 'petals'::text, 'bubbles'::text, 'stars'::text]))`),
	check("events_particle_intensity_check", sql`particle_intensity = ANY (ARRAY['soft'::text, 'normal'::text, 'festive'::text])`),
	check("events_particle_size_check", sql`particle_size = ANY (ARRAY['small'::text, 'normal'::text, 'large'::text])`),
	check("events_rsvp_quota_behavior_check", sql`rsvp_quota_behavior = ANY (ARRAY['message'::text, 'hide'::text])`),
	check("events_secondary_color_check", sql`(secondary_color IS NULL) OR (secondary_color ~ '^#[0-9A-Fa-f]{6}$'::text)`),
	check("events_dress_code_display_check", sql`dress_code_display = ANY (ARRAY['palette'::text, 'moodboard'::text])`),
	check("events_story_layout_check", sql`story_layout = ANY (ARRAY['left'::text, 'center'::text, 'cards'::text, 'tabs'::text, 'stories'::text])`),
	check("events_story_photo_shape_check", sql`story_photo_shape = ANY (ARRAY['rounded'::text, 'circle'::text, 'square'::text])`),
	check("events_whatsapp_invite_template_length", sql`(char_length(whatsapp_invite_template) >= 1) AND (char_length(whatsapp_invite_template) <= 1000)`),
]);

export const payments = pgTable("payments", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	userId: uuid("user_id").notNull(),
	eventId: uuid("event_id"),
	amountFcfa: integer("amount_fcfa").notNull(),
	currency: text().default('XOF').notNull(),
	paymentType: text("payment_type").default('publication').notNull(),
	status: text().default('pending').notNull(),
	paystackReference: text("paystack_reference").notNull(),
	paystackTransactionId: text("paystack_transaction_id"),
	paymentMethod: text("payment_method"),
	metadata: jsonb().default({}).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	kind: text().default('publication').notNull(),
	tier: offerTier(),
	discount: integer().default(0),
	promoCode: text("promo_code"),
	payerKind: text("payer_kind").default('owner').notNull(),
	payerName: text("payer_name"),
	payerContact: text("payer_contact"),
	receiptNumber: text("receipt_number"),
	confirmedAt: timestamp("confirmed_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	index("idx_payments_event").using("btree", table.eventId.asc().nullsLast().op("uuid_ops"), table.paymentType.asc().nullsLast().op("text_ops")),
	index("idx_payments_reference").using("btree", table.paystackReference.asc().nullsLast().op("text_ops")),
	index("idx_payments_user").using("btree", table.userId.asc().nullsLast().op("uuid_ops"), table.createdAt.desc().nullsFirst().op("timestamptz_ops")),
	uniqueIndex("payments_receipt_number_key").using("btree", table.receiptNumber.asc().nullsLast().op("text_ops")).where(sql`(receipt_number IS NOT NULL)`),
	foreignKey({
			columns: [table.eventId],
			foreignColumns: [events.id],
			name: "payments_event_id_fkey"
		}).onDelete("set null"),
	unique("payments_paystack_reference_key").on(table.paystackReference),
	check("payments_kind_check", sql`kind = ANY (ARRAY['publication'::text, 'upgrade'::text])`),
	check("payments_payer_kind_check", sql`payer_kind = ANY (ARRAY['owner'::text, 'proche'::text])`),
	check("payments_payment_type_check", sql`payment_type = ANY (ARRAY['publication'::text, 'addon_guestbook'::text])`),
	check("payments_status_check", sql`status = ANY (ARRAY['pending'::text, 'success'::text, 'failed'::text, 'abandoned'::text])`),
]);

export const promoCodes = pgTable("promo_codes", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	code: text().notNull(),
	discountPercent: integer("discount_percent").default(100).notNull(),
	maxUses: integer("max_uses"),
	uses: integer().default(0).notNull(),
	validFrom: timestamp("valid_from", { withTimezone: true, mode: 'string' }),
	validUntil: timestamp("valid_until", { withTimezone: true, mode: 'string' }),
	isActive: boolean("is_active").default(true).notNull(),
	notes: text(),
	createdBy: uuid("created_by"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	kind: text().default('percent').notNull(),
	value: integer(),
	campaignId: uuid("campaign_id"),
}, (table) => [
	unique("promo_codes_code_key").on(table.code),
	check("promo_codes_discount_range", sql`(discount_percent >= 0) AND (discount_percent <= 100)`),
	check("promo_codes_kind_check", sql`kind = ANY (ARRAY['percent'::text, 'amount'::text])`),
	check("promo_codes_max_uses_positive", sql`(max_uses IS NULL) OR (max_uses > 0)`),
]);

export const priceGrids = pgTable("price_grids", {
	id: text().primaryKey().notNull(),
	name: text().notNull(),
	standardPrice: integer("standard_price").notNull(),
	premiumPrice: integer("premium_price").notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
});

export const familySettings = pgTable("family_settings", {
	family: eventFamily().primaryKey().notNull(),
	priceGridId: text("price_grid_id").notNull(),
	standardGuestCap: integer("standard_guest_cap").default(100).notNull(),
	standardDaysAfterEvent: integer("standard_days_after_event").default(21).notNull(),
	premiumMonthsOnline: integer("premium_months_online").default(12).notNull(),
}, (table) => [
	foreignKey({
			columns: [table.priceGridId],
			foreignColumns: [priceGrids.id],
			name: "family_settings_price_grid_id_fkey"
		}),
]);

export const promotions = pgTable("promotions", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	family: eventFamily().notNull(),
	tier: offerTier().notNull(),
	kind: text().notNull(),
	value: integer().notNull(),
	label: text().notNull(),
	startsAt: timestamp("starts_at", { withTimezone: true, mode: 'string' }).notNull(),
	endsAt: timestamp("ends_at", { withTimezone: true, mode: 'string' }).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	check("promotions_kind_check", sql`kind = ANY (ARRAY['percent'::text, 'amount'::text])`),
]);

export const priceHistory = pgTable("price_history", {
	id: bigserial({ mode: "bigint" }).primaryKey().notNull(),
	changedBy: uuid("changed_by"),
	summary: text().notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
});

export const themes = pgTable("themes", {
	id: text().primaryKey().notNull(),
	name: text().notNull(),
	families: eventFamily().array().notNull(),
	tier: offerTier().default('standard').notNull(),
	moods: text().array().default(sql`'{}'::text[]`),
	tokens: jsonb().default({}).notNull(),
	audioTrack: text("audio_track"),
	status: text().default('published').notNull(),
	position: integer().default(0),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	check("themes_status_check", sql`status = ANY (ARRAY['draft'::text, 'published'::text, 'archived'::text])`),
]);

export const seatingTables = pgTable("seating_tables", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	eventId: uuid("event_id").notNull(),
	name: text().default("").notNull(),
	number: integer().notNull(),
	capacity: integer().default(10).notNull(),
	shape: text().default('ronde').notNull(),
	isLocked: boolean("is_locked").default(false).notNull(),
	sortOrder: integer("sort_order").default(0).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("seating_tables_event_idx").using("btree", table.eventId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.eventId],
			foreignColumns: [events.id],
			name: "seating_tables_event_id_fkey"
		}).onDelete("cascade"),
	unique("seating_tables_event_number_key").on(table.eventId, table.number),
	check("seating_tables_shape_check", sql`shape = ANY (ARRAY['ronde'::text, 'rectangle'::text])`),
]);

export const rsvpMilestonesSent = pgTable("rsvp_milestones_sent", {
	eventId: uuid("event_id").notNull(),
	milestone: integer().notNull(),
	sentAt: timestamp("sent_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.eventId],
			foreignColumns: [events.id],
			name: "rsvp_milestones_sent_event_id_fkey"
		}).onDelete("cascade"),
	primaryKey({ columns: [table.eventId, table.milestone], name: "rsvp_milestones_sent_pkey"}),
]);

export const dailySummaries = pgTable("daily_summaries", {
	eventId: uuid("event_id").notNull(),
	day: date().notNull(),
	status: text().default('sending').notNull(),
	untilAt: timestamp("until_at", { withTimezone: true, mode: 'string' }).notNull(),
	claimedAt: timestamp("claimed_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.eventId],
			foreignColumns: [events.id],
			name: "daily_summaries_event_id_fkey"
		}).onDelete("cascade"),
	primaryKey({ columns: [table.eventId, table.day], name: "daily_summaries_pkey"}),
	check("daily_summaries_status_check", sql`status = ANY (ARRAY['sending'::text, 'sent'::text, 'failed'::text])`),
]);

export const legacyPages = pgTable("legacy_pages", {
	eventId: uuid("event_id").primaryKey().notNull(),
	snapshot: jsonb().notNull(),
	design: text().default('v1').notNull(),
	decidedAt: timestamp("decided_at", { withTimezone: true, mode: 'string' }),
	seenAt: timestamp("seen_at", { withTimezone: true, mode: 'string' }),
	emailedAt: timestamp("emailed_at", { withTimezone: true, mode: 'string' }),
	capturedAt: timestamp("captured_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.eventId],
			foreignColumns: [events.id],
			name: "legacy_pages_event_id_fkey"
		}).onDelete("cascade"),
	check("legacy_pages_design_check", sql`design = ANY (ARRAY['v1'::text, 'v2'::text])`),
]);

export const adminAuditLog = pgTable("admin_audit_log", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	actorId: uuid("actor_id").notNull(),
	actorEmail: text("actor_email"),
	action: text().notNull(),
	ok: boolean().default(true).notNull(),
	details: jsonb(),
	ip: text(),
}, (table) => [
	index("idx_admin_audit_log_created_at").using("btree", table.createdAt.desc().nullsFirst().op("timestamptz_ops")),
]);

export const rateLimits = pgTable("rate_limits", {
	key: text().primaryKey().notNull(),
	windowStart: timestamp("window_start", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	hits: integer().default(1).notNull(),
}, (table) => [
	index("idx_rate_limits_window_start").using("btree", table.windowStart.asc().nullsLast().op("timestamptz_ops")),
]);
