"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { ErrorNotebookItem } from "@/types";
import { INITIAL_QUESTIONS } from "@/lib/questions";
import { ErrorNotebookList } from "@/components/exams/ErrorNotebookList";
import { Loader2 } from "lucide-react";

export default function CadernoErrosPage() {
  const supabase = createClient();
  const [items, setItems] = useState<ErrorNotebookItem[]>([]);
  const [userId, setUserId] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchErrorNotebook = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (user) {
          setUserId(user.id);

          const { data: dbItems } = await supabase
            .from("error_notebook")
            .select("*, questions(*)")
            .eq("user_id", user.id)
            .order("last_wrong_at", { ascending: false });

          if (dbItems && dbItems.length > 0) {
            const mapped = dbItems.map((item: any) => ({
              ...item,
              question: {
                ...item.questions,
                options:
                  typeof item.questions?.options === "string"
                    ? JSON.parse(item.questions.options)
                    : item.questions?.options || [],
              },
            }));
            setItems(mapped);
          } else {
            setItems([]);
          }
          setLoading(false);
          return;
        }

        setItems([]);
      } catch (err) {
        console.error("Erro ao carregar caderno de erros:", err);
        setItems([]);
      } finally {
        setLoading(false);
      }
    };

    fetchErrorNotebook();
  }, []);

  if (loading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3 text-gray-500">
        <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
        <span className="text-sm font-medium">Carregando seu Caderno de Erros Inteligente...</span>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in duration-300">
      <ErrorNotebookList initialItems={items} userId={userId} />
    </div>
  );
}
