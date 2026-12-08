import { relations } from "drizzle-orm/relations";
import { events, pageViews, supportTickets, supportMessages, storySteps, guestbookMessages, ceremonies, rsvps, guests, promoCodes, promoCodeRedemptions, profiles, notifications, emailAutomationLog, payments, priceGrids, familySettings, rsvpMilestonesSent, seatingTables } from "./schema";

export const pageViewsRelations = relations(pageViews, ({one}) => ({
	event: one(events, {
		fields: [pageViews.eventId],
		references: [events.id]
	}),
}));

export const eventsRelations = relations(events, ({many}) => ({
	pageViews: many(pageViews),
	storySteps: many(storySteps),
	guestbookMessages: many(guestbookMessages),
	rsvps: many(rsvps),
	profiles: many(profiles),
	notifications: many(notifications),
	guests: many(guests),
	emailAutomationLogs: many(emailAutomationLog),
	ceremonies: many(ceremonies),
	payments: many(payments),
	rsvpMilestonesSents: many(rsvpMilestonesSent),
	seatingTables: many(seatingTables),
}));

export const supportMessagesRelations = relations(supportMessages, ({one}) => ({
	supportTicket: one(supportTickets, {
		fields: [supportMessages.ticketId],
		references: [supportTickets.id]
	}),
}));

export const supportTicketsRelations = relations(supportTickets, ({many}) => ({
	supportMessages: many(supportMessages),
}));

export const storyStepsRelations = relations(storySteps, ({one}) => ({
	event: one(events, {
		fields: [storySteps.eventId],
		references: [events.id]
	}),
}));

export const guestbookMessagesRelations = relations(guestbookMessages, ({one}) => ({
	event: one(events, {
		fields: [guestbookMessages.eventId],
		references: [events.id]
	}),
}));

export const rsvpsRelations = relations(rsvps, ({one}) => ({
	ceremony: one(ceremonies, {
		fields: [rsvps.ceremonyId],
		references: [ceremonies.id]
	}),
	event: one(events, {
		fields: [rsvps.eventId],
		references: [events.id]
	}),
	guest: one(guests, {
		fields: [rsvps.guestId],
		references: [guests.id]
	}),
}));

export const ceremoniesRelations = relations(ceremonies, ({one, many}) => ({
	rsvps: many(rsvps),
	event: one(events, {
		fields: [ceremonies.eventId],
		references: [events.id]
	}),
}));

export const guestsRelations = relations(guests, ({one, many}) => ({
	rsvps: many(rsvps),
	event: one(events, {
		fields: [guests.eventId],
		references: [events.id]
	}),
	seatingTable: one(seatingTables, {
		fields: [guests.tableId],
		references: [seatingTables.id]
	}),
}));

export const seatingTablesRelations = relations(seatingTables, ({one, many}) => ({
	event: one(events, {
		fields: [seatingTables.eventId],
		references: [events.id]
	}),
	guests: many(guests),
}));

export const promoCodeRedemptionsRelations = relations(promoCodeRedemptions, ({one}) => ({
	promoCode: one(promoCodes, {
		fields: [promoCodeRedemptions.promoCodeId],
		references: [promoCodes.id]
	}),
}));

export const promoCodesRelations = relations(promoCodes, ({many}) => ({
	promoCodeRedemptions: many(promoCodeRedemptions),
}));

export const profilesRelations = relations(profiles, ({one}) => ({
	event: one(events, {
		fields: [profiles.activeEventId],
		references: [events.id]
	}),
}));

export const notificationsRelations = relations(notifications, ({one}) => ({
	event: one(events, {
		fields: [notifications.eventId],
		references: [events.id]
	}),
}));

export const emailAutomationLogRelations = relations(emailAutomationLog, ({one}) => ({
	event: one(events, {
		fields: [emailAutomationLog.eventId],
		references: [events.id]
	}),
}));

export const paymentsRelations = relations(payments, ({one}) => ({
	event: one(events, {
		fields: [payments.eventId],
		references: [events.id]
	}),
}));

export const familySettingsRelations = relations(familySettings, ({one}) => ({
	priceGrid: one(priceGrids, {
		fields: [familySettings.priceGridId],
		references: [priceGrids.id]
	}),
}));

export const priceGridsRelations = relations(priceGrids, ({many}) => ({
	familySettings: many(familySettings),
}));

export const rsvpMilestonesSentRelations = relations(rsvpMilestonesSent, ({one}) => ({
	event: one(events, {
		fields: [rsvpMilestonesSent.eventId],
		references: [events.id]
	}),
}));