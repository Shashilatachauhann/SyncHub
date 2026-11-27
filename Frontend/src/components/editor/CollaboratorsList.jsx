import { Crown, UserPlus } from "lucide-react";

const getInitials = (name) =>
  name ? name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase() : "U";

const CollaboratorsList = ({ collaborators, ownerId, onCopyId, copied }) => (
  <div className="min-h-0 flex-1 overflow-y-auto bg-[#F6F3EC] p-4 text-[#23291E]">
    <div className="mb-4">
      <h2 className="text-xs font-bold text-[#23291E]">People in this room</h2>
      <p className="mt-1 text-[10px] text-[#68705E]">{collaborators.length} currently online</p>
    </div>

    {collaborators.length === 0 ? (
      <div className="rounded-xl border border-dashed border-[#CFC5B2] bg-[#FAF8F4] px-4 py-8 text-center">
        <p className="text-xs font-semibold text-[#3A4232]">No collaborators online</p>
        <p className="mt-1 text-[10px] text-[#68705E]">Invite someone to start collaborating.</p>
      </div>
    ) : (
      <div className="space-y-2">
        {collaborators.map((user) => (
          <div
            key={user.id}
            className="flex items-center gap-3 rounded-xl border border-transparent p-2.5 transition hover:border-[#D8D0C0] hover:bg-[#EFEAE0]"
          >
            <div className="relative shrink-0">
              {user.avatar ? (
                <img src={user.avatar} alt={user.name} className="h-9 w-9 rounded-xl object-cover" />
              ) : (
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#4D642B] text-xs font-extrabold text-[#F9F7F2]">
                  {getInitials(user.name)}
                </div>
              )}
              <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#F6F3EC] bg-emerald-600" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1.5 truncate text-xs font-bold text-[#23291E]">
                <span className="truncate">{user.name}</span>
                {user.id === ownerId && (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-700/20 bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-bold text-amber-800">
                    <Crown size={9} /> Owner
                  </span>
                )}
              </p>
              <p className="mt-0.5 text-[10px] font-medium text-[#4D642B]">Online now</p>
            </div>
          </div>
        ))}
      </div>
    )}

    <button
      onClick={onCopyId}
      className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-[#4D642B]/30 bg-[#4D642B] px-3 py-2.5 text-xs font-bold text-[#F9F7F2] transition hover:bg-[#3F5322]"
    >
      <UserPlus size={14} />
      {copied ? "Room ID copied" : "Invite collaborator"}
    </button>
  </div>
);

export default CollaboratorsList;