import {type GroupCategoryId } from "~/routes/group";
export type GroupMemberUser = {
  _id: string;
  name: string;
  email: string;
};

export type Group = {
  _id: string;
  name: string;
  description: string;
  category: GroupCategoryId;
  createdBy: string; // user id
  createdAt: string; // ISO string after JSON
  updatedAt: string;
};

export type GroupMember = {
  _id: string;
  group: string; // group id
  user: GroupMemberUser; // populated
  createdAt: string;
  updatedAt: string;
};

export type GroupWithMembers = {
  group: Group;
  members: GroupMember[];
};