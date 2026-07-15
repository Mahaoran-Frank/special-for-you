import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const submissions = sqliteTable("submissions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  clientKey: text("client_key").notNull().unique(),
  submissionTime: text("submission_time").notNull(),
  invitationStatus: text("invitation_status").notNull(),
  selectedDate: text("selected_date"),
  customDate: text("custom_date"),
  selectedFood: text("selected_food"),
  customFood: text("custom_food"),
  selectedActivities: text("selected_activities"),
  customActivity: text("custom_activity"),
  additionalMessage: text("additional_message"),
});
