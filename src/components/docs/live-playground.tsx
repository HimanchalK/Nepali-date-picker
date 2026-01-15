"use client";

import React, { useState, Suspense } from "react";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import BSDatePicker from "@/components/BSDatePicker";
import { PickerSkeleton } from "./picker-skeleton";
import { BSDate } from "@/lib/bs-calendar/types";

export function LivePlayground() {
  const [locale, setLocale] = useState<"en" | "np">("en");
  const [mode, setMode] = useState<"inline" | "popover">("inline");
  const [withTime, setWithTime] = useState(false);
  const [useMinMax, setUseMinMax] = useState(false);
  const [selectedDate, setSelectedDate] = useState<BSDate | undefined>();

  const minDate = useMinMax ? { year: 2081, month: 0, day: 1 } : undefined;
  const maxDate = useMinMax ? { year: 2081, month: 11, day: 30 } : undefined;

  return (
    <div className="rounded-xl border border-border overflow-hidden">
      {/* Controls */}
      <div className="p-4 bg-muted/30 border-b border-border space-y-4">
        <h3 className="font-semibold text-sm">Playground Controls</h3>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {/* Locale */}
          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground">Locale</Label>
            <div className="flex gap-1">
              <Button 
                size="sm" 
                variant={locale === "en" ? "default" : "outline"}
                onClick={() => setLocale("en")}
                className="flex-1"
              >
                EN
              </Button>
              <Button 
                size="sm" 
                variant={locale === "np" ? "default" : "outline"}
                onClick={() => setLocale("np")}
                className="flex-1"
              >
                NP
              </Button>
            </div>
          </div>

          {/* Mode */}
          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground">Mode</Label>
            <div className="flex gap-1">
              <Button 
                size="sm" 
                variant={mode === "inline" ? "default" : "outline"}
                onClick={() => setMode("inline")}
                className="flex-1"
              >
                Inline
              </Button>
              <Button 
                size="sm" 
                variant={mode === "popover" ? "default" : "outline"}
                onClick={() => setMode("popover")}
                className="flex-1"
              >
                Popover
              </Button>
            </div>
          </div>

          {/* With Time */}
          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground">Time Picker</Label>
            <Button 
              size="sm" 
              variant={withTime ? "default" : "outline"}
              onClick={() => setWithTime(!withTime)}
              className="w-full"
            >
              {withTime ? "Enabled" : "Disabled"}
            </Button>
          </div>

          {/* Min/Max */}
          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground">Validation</Label>
            <Button 
              size="sm" 
              variant={useMinMax ? "default" : "outline"}
              onClick={() => setUseMinMax(!useMinMax)}
              className="w-full"
            >
              {useMinMax ? "2081 Only" : "No Limits"}
            </Button>
          </div>
        </div>
      </div>

      {/* Preview */}
      <div className="p-6 flex flex-col items-center gap-4">
        <Suspense fallback={<PickerSkeleton />}>
          <BSDatePicker 
            key={`${locale}-${mode}-${withTime}-${useMinMax}`}
            locale={locale}
            mode={mode}
            withTime={withTime}
            minDate={minDate}
            maxDate={maxDate}
            onChange={setSelectedDate}
          />
        </Suspense>
        
        {/* Selected Value Display */}
        {selectedDate && (
          <div className="text-sm font-mono px-4 py-2 bg-muted rounded-lg">
            Selected: {selectedDate.year}/{selectedDate.month + 1}/{selectedDate.day}
            {selectedDate.hour !== undefined && ` ${selectedDate.hour}:${selectedDate.minute?.toString().padStart(2, '0')}`}
          </div>
        )}
      </div>

      {/* Generated Code */}
      <div className="p-4 bg-muted/20 border-t border-border">
        <pre className="text-xs font-mono overflow-x-auto p-3 bg-background rounded-lg">
{`<BSDatePicker 
  locale="${locale}"
  mode="${mode}"${withTime ? `
  withTime` : ''}${useMinMax ? `
  minDate={{ year: 2081, month: 0, day: 1 }}
  maxDate={{ year: 2081, month: 11, day: 30 }}` : ''}
/>`}
        </pre>
      </div>
    </div>
  );
}
