"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Search } from "lucide-react";

export interface SelectOption {
  value: string;
  label: string;
  sublabel?: string;
  dotColor?: string;
}

export interface SelectOptionGroup {
  label: string;
  options: SelectOption[];
}

interface CustomSelectProps {
  id?: string;
  ariaLabel?: string;
  value: string;
  onChange: (value: string) => void;
  options?: SelectOption[];
  groups?: SelectOptionGroup[];
  placeholder?: string;
  disabled?: boolean;
  size?: "sm" | "md";
  searchable?: boolean;
  className?: string;
}

interface MenuPosition {
  top: number;
  left: number;
  width: number;
  openUpward: boolean;
  maxHeight: number;
}

export default function CustomSelect({
  id,
  ariaLabel,
  value,
  onChange,
  options,
  groups,
  placeholder = "Select an option",
  disabled = false,
  size = "md",
  searchable,
  className = "",
}: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [mounted, setMounted] = useState<boolean>(false);
  const [menuPos, setMenuPos] = useState<MenuPosition | null>(null);

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const allFlatOptions = useMemo<SelectOption[]>(() => {
    if (groups && groups.length > 0) {
      return groups.flatMap((g) => g.options);
    }
    return options || [];
  }, [options, groups]);

  const selectedOption = useMemo(
    () => allFlatOptions.find((opt) => opt.value === value) || null,
    [allFlatOptions, value]
  );

  const showSearch =
    searchable !== undefined ? searchable : allFlatOptions.length >= 8;

  const filteredGroups = useMemo<SelectOptionGroup[] | null>(() => {
    if (!groups || groups.length === 0) return null;
    const q = searchTerm.trim().toLowerCase();
    if (!q) return groups;
    return groups
      .map((g) => ({
        label: g.label,
        options: g.options.filter(
          (opt) =>
            opt.label.toLowerCase().includes(q) ||
            (opt.sublabel || "").toLowerCase().includes(q)
        ),
      }))
      .filter((g) => g.options.length > 0);
  }, [groups, searchTerm]);

  const filteredFlatOptions = useMemo<SelectOption[]>(() => {
    const base = options || [];
    const q = searchTerm.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        (opt.sublabel || "").toLowerCase().includes(q)
    );
  }, [options, searchTerm]);

  const updatePosition = () => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;

    const spaceBelow = viewportHeight - rect.bottom - 14;
    const spaceAbove = rect.top - 14;
    const desiredHeight = Math.min(310, Math.max(160, allFlatOptions.length * 40 + (showSearch ? 54 : 16)));

    const openUpward = spaceBelow < Math.min(220, desiredHeight) && spaceAbove > spaceBelow;
    const availableSpace = openUpward ? spaceAbove : spaceBelow;
    const maxHeight = Math.max(150, Math.min(320, availableSpace));

    const minMenuWidth = size === "sm" ? Math.max(rect.width, 195) : rect.width;
    const clampedWidth = Math.min(minMenuWidth, viewportWidth - 20);
    const clampedLeft = Math.max(
      10,
      Math.min(rect.left, viewportWidth - clampedWidth - 10)
    );

    setMenuPos({
      top: openUpward ? rect.top - 8 : rect.bottom + 8,
      left: clampedLeft,
      width: clampedWidth,
      openUpward,
      maxHeight,
    });
  };

  useEffect(() => {
    if (!isOpen) {
      setSearchTerm("");
      return;
    }

    updatePosition();

    if (showSearch) {
      window.setTimeout(() => {
        searchInputRef.current?.focus();
      }, 30);
    }

    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }
      setIsOpen(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    const handleReposition = () => updatePosition();

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleReposition);
    window.addEventListener("scroll", handleReposition, true);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleReposition);
      window.removeEventListener("scroll", handleReposition, true);
    };
  }, [isOpen, showSearch, allFlatOptions.length]);

  const handleToggle = () => {
    if (disabled) return;
    setIsOpen((prev) => !prev);
  };

  const handleSelectOption = (optionValue: string) => {
    onChange(optionValue);
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  const renderOptionRow = (opt: SelectOption) => {
    const isSelected = opt.value === value;
    return (
      <button
        key={opt.value}
        type="button"
        role="option"
        aria-selected={isSelected}
        onClick={() => handleSelectOption(opt.value)}
        className={`group flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left transition-all duration-150 ${
          isSelected
            ? "bg-gradient-to-r from-[#FF5500]/14 to-[#FF7733]/10 text-[#FF5500] font-semibold"
            : "text-zinc-700 dark:text-zinc-200 hover:bg-orange-50/90 dark:hover:bg-white/[0.06] hover:text-zinc-950 dark:hover:text-white"
        }`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          {opt.dotColor && (
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${opt.dotColor}`}
            />
          )}
          <div className="min-w-0">
            <div className="truncate text-xs sm:text-[13px] leading-snug">
              {opt.label}
            </div>
            {opt.sublabel && (
              <div className="truncate text-[10px] font-normal text-zinc-400 dark:text-zinc-500">
                {opt.sublabel}
              </div>
            )}
          </div>
        </div>

        {isSelected && (
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#FF5500] text-white shadow-xs">
            <Check className="h-3 w-3 stroke-[2.75]" />
          </span>
        )}
      </button>
    );
  };

  const triggerSizing =
    size === "sm"
      ? "rounded-xl px-3 py-1.5 text-xs min-w-[130px]"
      : "rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm w-full";

  const dropdownPortal =
    isOpen && mounted && menuPos
      ? createPortal(
          <div
            ref={menuRef}
            role="listbox"
            aria-label={ariaLabel || placeholder}
            style={{
              position: "fixed",
              top: menuPos.top,
              left: menuPos.left,
              width: menuPos.width,
              transform: menuPos.openUpward ? "translateY(-100%)" : "none",
              zIndex: 9999,
            }}
            className="overflow-hidden rounded-2xl border border-orange-200/80 dark:border-white/15 bg-white/95 dark:bg-[#141720]/95 shadow-[0_24px_60px_-15px_rgba(255,85,0,0.20)] dark:shadow-[0_24px_60px_-15px_rgba(0,0,0,0.7)] backdrop-blur-2xl"
          >
            {/* Optional Quick Search Bar for Longer Lists */}
            {showSearch && (
              <div className="border-b border-orange-100/80 dark:border-white/10 p-2">
                <div className="relative flex items-center">
                  <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-zinc-400" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Filter options..."
                    className="w-full rounded-xl bg-orange-50/60 dark:bg-zinc-900/90 py-1.5 pl-8 pr-3 text-xs text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-[#FF5500]/50"
                  />
                </div>
              </div>
            )}

            {/* Scrollable Options Container */}
            <div
              style={{ maxHeight: menuPos.maxHeight - (showSearch ? 52 : 0) }}
              className="custom-dropdown-scroll overflow-y-auto p-1.5 space-y-0.5"
            >
              {filteredGroups ? (
                filteredGroups.length > 0 ? (
                  filteredGroups.map((group) => (
                    <div key={group.label} className="pb-1 last:pb-0">
                      <div className="px-3 pt-2 pb-1 text-[10px] font-bold uppercase tracking-[0.12em] text-zinc-400 dark:text-zinc-500">
                        {group.label}
                      </div>
                      <div className="space-y-0.5">
                        {group.options.map(renderOptionRow)}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="px-3 py-4 text-center text-xs text-zinc-400">
                    No matching options
                  </div>
                )
              ) : filteredFlatOptions.length > 0 ? (
                filteredFlatOptions.map(renderOptionRow)
              ) : (
                <div className="px-3 py-4 text-center text-xs text-zinc-400">
                  No matching options
                </div>
              )}
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <div className={`relative ${size === "sm" ? "inline-block" : "w-full"} ${className}`}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={handleToggle}
        className={`group flex items-center justify-between gap-2.5 border font-medium transition-all duration-200 focus:outline-none disabled:opacity-50 ${triggerSizing} ${
          isOpen
            ? "border-[#FF5500] bg-white dark:bg-zinc-900 text-zinc-950 dark:text-white ring-2 ring-[#FF5500]/15 shadow-sm"
            : "border-orange-200/60 dark:border-white/10 bg-[#FFF9F5] dark:bg-[#141720] text-zinc-900 dark:text-zinc-100 hover:border-orange-300 dark:hover:border-white/25 hover:bg-white dark:hover:bg-zinc-900"
        }`}
      >
        <span className="flex min-w-0 items-center gap-2 truncate">
          {selectedOption?.dotColor && (
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${selectedOption.dotColor}`}
            />
          )}
          <span className="truncate">
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
            isOpen
              ? "rotate-180 text-[#FF5500]"
              : "text-zinc-400 group-hover:text-[#FF5500]"
          }`}
        />
      </button>

      {dropdownPortal}
    </div>
  );
}
