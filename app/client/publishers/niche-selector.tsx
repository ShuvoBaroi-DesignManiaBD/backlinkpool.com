"use client"

import * as React from "react"
import { Check, ChevronsUpDown, ChevronRight, ChevronDown } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

interface Category {
  id: number
  name: string
}

interface NicheSelectorProps {
  categories: Category[]
  value?: string
  onChange: (value: string) => void
}

interface TreeNode {
  id: number
  name: string
  fullName: string
  children: TreeNode[]
}

function buildTree(categories: Category[]): TreeNode[] {
  const root: TreeNode[] = []
  const map = new Map<string, TreeNode>()

  // Sort by path length and name to ensure consistent hierarchy
  const sorted = [...categories].sort((a, b) => a.name.localeCompare(b.name))

  for (const cat of sorted) {
    const parts = cat.name.split('/').filter(Boolean)
    const name = parts[parts.length - 1]
    const parentPath = "/" + parts.slice(0, -1).join("/")
    
    const node: TreeNode = {
      id: cat.id,
      name: name,
      fullName: cat.name,
      children: []
    }
    
    map.set(cat.name, node)

    if (parts.length === 1) {
      root.push(node)
    } else {
      const parent = map.get(parentPath)
      if (parent) {
        parent.children.push(node)
      } else {
        // Fallback for orphans or unexpected structure
        root.push(node)
      }
    }
  }
  
  return root
}

const CategoryTreeItem = ({ 
  node, 
  depth = 0, 
  selectedId, 
  onSelect 
}: { 
  node: TreeNode
  depth?: number
  selectedId?: string
  onSelect: (id: string) => void 
}) => {
  const [expanded, setExpanded] = React.useState(false)
  const hasChildren = node.children.length > 0
  const isSelected = selectedId === node.id.toString()

  return (
    <div>
      <div 
        className={cn(
          "flex items-center py-1.5 px-2 text-sm hover:bg-accent hover:text-accent-foreground cursor-pointer rounded-sm",
          isSelected && "bg-accent text-accent-foreground font-medium"
        )}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
        onClick={() => onSelect(node.id.toString())}
      >
        {hasChildren ? (
          <div 
            className="mr-1 h-4 w-4 flex items-center justify-center hover:bg-muted rounded-sm"
            onClick={(e) => {
              e.stopPropagation()
              setExpanded(!expanded)
            }}
          >
            {expanded ? (
              <ChevronDown className="h-3 w-3" />
            ) : (
              <ChevronRight className="h-3 w-3" />
            )}
          </div>
        ) : (
          <div className="w-5" /> // Spacer for alignment
        )}
        
        <span className="flex-1 truncate">{node.name}</span>
        
        {isSelected && <Check className="ml-auto h-4 w-4" />}
      </div>
      
      {expanded && hasChildren && (
        <div>
          {node.children.map(child => (
            <CategoryTreeItem 
              key={child.id} 
              node={child} 
              depth={depth + 1} 
              selectedId={selectedId}
              onSelect={onSelect}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export function NicheSelector({ categories, value, onChange }: NicheSelectorProps) {
  const [open, setOpen] = React.useState(false)
  const [searchQuery, setSearchQuery] = React.useState("")

  const treeData = React.useMemo(() => buildTree(categories), [categories])

  // Filter categories based on search query (flat list)
  const filteredCategories = React.useMemo(() => {
    if (!searchQuery) return [];
    const lowerQuery = searchQuery.toLowerCase();
    return categories
      .filter((category) => category.name.toLowerCase().includes(lowerQuery))
      .slice(0, 100);
  }, [categories, searchQuery]);

  const selectedCategory = categories.find((category) => category.id.toString() === value)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
        >
          {selectedCategory ? selectedCategory.name : "All Niches"}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[400px] p-0" align="start">
        <Command shouldFilter={false}>
          <CommandInput 
            placeholder="Search niche..." 
            value={searchQuery}
            onValueChange={setSearchQuery}
          />
          
          {searchQuery ? (
            <CommandList>
              <CommandEmpty>No niche found.</CommandEmpty>
              <CommandGroup>
                {filteredCategories.map((category) => (
                  <CommandItem
                    key={category.id}
                    value={category.name}
                    onSelect={() => {
                      onChange(category.id.toString())
                      setOpen(false)
                      setSearchQuery("")
                    }}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        value === category.id.toString() ? "opacity-100" : "opacity-0"
                      )}
                    />
                    {category.name}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          ) : (
            <div className="max-h-[300px] overflow-hidden">
               <ScrollArea className="h-[300px]">
                 <div className="p-1">
                   <div 
                      className={cn(
                        "flex items-center py-1.5 px-2 text-sm hover:bg-accent hover:text-accent-foreground cursor-pointer rounded-sm pl-8",
                        !value && "bg-accent text-accent-foreground font-medium"
                      )}
                      onClick={() => {
                        onChange("")
                        setOpen(false)
                      }}
                    >
                      <div className="w-5" />
                      All Niches
                      {!value && <Check className="ml-auto h-4 w-4" />}
                   </div>
                   {treeData.map(node => (
                     <CategoryTreeItem 
                       key={node.id} 
                       node={node} 
                       selectedId={value}
                       onSelect={(id) => {
                         onChange(id)
                         setOpen(false)
                       }}
                     />
                   ))}
                 </div>
               </ScrollArea>
            </div>
          )}
        </Command>
      </PopoverContent>
    </Popover>
  )
}
