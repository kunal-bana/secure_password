import { Schema, models, model, Types } from "mongoose"

const VaultEntrySchema = new Schema(
  {
    owner: { type: Types.ObjectId, ref: "User", index: true, required: true },
    // Encrypted strings (title, username, notes, password) received from client
    title: { type: String, required: true }, // can be plain or encrypted label; we expect encrypted or masked if desired
    username: { type: String, required: true },
    passwordCipher: { type: String, required: true },
    url: { type: String, default: "" },
    notesCipher: { type: String, default: "" },
  },
  { timestamps: true },
)

const VaultEntry = models.VaultEntry || model("VaultEntry", VaultEntrySchema)
export default VaultEntry
