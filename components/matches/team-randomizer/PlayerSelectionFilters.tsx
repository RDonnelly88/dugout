import { Search } from "lucide-react";
import React from "react";

import ActiveFilter from "@/components/players/ActiveFilter";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { usePermission } from "@/lib/permission-utils";

interface PlayerSelectionFiltersProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  showActiveOnly: boolean;
  setShowActiveOnly: (show: boolean) => void;
  totalCount: number;
  filteredCount: number;
  /** Everyone picked, not just the ones on screen. */
  selectedCount: number;
  /** Picked but filtered out of view. */
  hiddenSelectedCount: number;
}

const PlayerSelectionFilters = ({
  searchTerm,
  setSearchTerm,
  showActiveOnly,
  setShowActiveOnly,
  totalCount,
  filteredCount,
  selectedCount,
  hiddenSelectedCount,
}: PlayerSelectionFiltersProps) => {
  // Only somebody who can change players gets the switches to explain.
  const { canManage: can, ready } = usePermission();
  const canManage = ready && can();
  return (
    <div className="space-y-3">
      <div className="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
        <div className="relative max-w-xs min-w-0 flex-1">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search players..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="h-9 pl-9"
          />
        </div>

        <ActiveFilter
          value={showActiveOnly ? "active" : "all"}
          onChange={(scope) => setShowActiveOnly(scope === "active")}
        />
      </div>

      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Badge variant="secondary" className="text-xs">
          {selectedCount} of {totalCount} playing
        </Badge>
        {filteredCount !== totalCount && (
          <Badge variant="outline" className="text-xs">
            Showing {filteredCount}
          </Badge>
        )}
        {hiddenSelectedCount > 0 && (
          <Badge variant="outline" className="text-xs">
            {hiddenSelectedCount} picked but hidden
          </Badge>
        )}
        {canManage && (
          <span className="ml-auto hidden sm:inline">
            The switch on each row marks a player active.
          </span>
        )}
      </div>
    </div>
  );
};

export default PlayerSelectionFilters;
