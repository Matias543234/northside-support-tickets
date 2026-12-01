"use client";
import { useEffect, useRef, useState } from "react";
import { supabase } from "./lib/supabase";
import type { Ticket } from "./lib/supabase";
import { Button, Group, TextInput, Modal, Textarea, Divider, Stack, Text, Badge, Menu, useMantineColorScheme, Select } from "@mantine/core";
import { notifications } from "@mantine/notifications";
export default function Home() {

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all");
  const [createModalOpened, setCreateModalOpened] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [staffName, setStaffName] = useState("");
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);

  const [editingTicket, setEditingTicket] = useState<Ticket | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editStaffName, setEditStaffName] = useState("");
  const [editStatus, setEditStatus] = useState("open");

  const isSubmittingRef = useRef(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const isUpdatingRef = useRef(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const isDeletingRef = useRef(false);
  const [isDeleting, setIsDeleting] = useState(false)

  
  const [deletingTicket, setDeletingTicket] = useState <Ticket | null>(null);

  const { setColorScheme } = useMantineColorScheme();

 

  



  // Fetches all tickets from Supabase, ordered by newest first.
  const loadTickets = async () =>{
    const {data, error} = await supabase
    .from("tickets")
    .select("*")
    .order("created_at", { ascending: false});

    if(error){
      console.log(error.message);
    }else{
      setTickets(data ?? []);
      
    }

  };


  useEffect(() =>{
    loadTickets();


  }, []);

  // Creates a new ticket and saves it to Supabase.
  const handleCreateTicket = async(event: React.FormEvent) => {

  event.preventDefault();

  if (isSubmittingRef.current) {
    return;
  }

  isSubmittingRef.current = true;
  setIsSubmitting(true);

  try {
    const { error } = await supabase
      .from("tickets")
      .insert({
        title: title,
        description: description,
        staff_name: staffName
      });

    if (error) {
      notifications.show({
        title: "Error",
        message: error.message,
        color: "red",
      });

      console.log(error.message);
      return;
    }

    await loadTickets();

    notifications.show({
      title: "Success",
      message: "Ticket created successfully!",
      color: "green",
    });

    setTitle("");
    setDescription("");
    setStaffName("");
    setCreateModalOpened(false);

  } finally {
    isSubmittingRef.current = false;
    setIsSubmitting(false);
  }

  };

  

  const filteredTickets = tickets.filter((ticket) =>{
    const matchesSearch = 
      ticket.title.toLowerCase().includes(searchTerm.toLowerCase())||
      ticket.description.toLowerCase().includes(searchTerm.toLowerCase())||
      ticket.staff_name.toLowerCase().includes(searchTerm.toLowerCase())
    

    const matchesStatus = 

      statusFilter === "all" || ticket.status === statusFilter;

    
    return matchesSearch && matchesStatus;

    
  });

  // Updates the selected ticket in Supabase.
const handleUpdateTicket = async (event: React.FormEvent) => {
  event.preventDefault();

  if (!editingTicket || isUpdatingRef.current) {
    return;
  }

  isUpdatingRef.current = true;
  setIsUpdating(true);

  try {
    const { error } = await supabase
      .from("tickets")
      .update({
        title: editTitle,
        description: editDescription,
        staff_name: editStaffName,
        status: editStatus
      })
      .eq("id", editingTicket.id);

    if (error) {
      notifications.show({
        title: "Error",
        message: error.message,
        color: "red",
      });

      console.log(error.message);
      return;
    }

    await loadTickets();

    notifications.show({
      title: "Success",
      message: "Ticket updated successfully!",
      color: "green",
    });

    setEditingTicket(null);

  } finally {
    isUpdatingRef.current = false;
    setIsUpdating(false);
    }
  
  }

  // Deletes the selected ticket from Supabase.
const handleDeleteTicekt = async () => {
  if (!deletingTicket || isDeletingRef.current) {
    return;
  }

  isDeletingRef.current = true;
  setIsDeleting(true);

  try {
    const { error } = await supabase
      .from("tickets")
      .delete()
      .eq("id", deletingTicket.id);

    if (error) {
      notifications.show({
        title: "Error",
        message: error.message,
        color: "red",
      });

      console.log(error.message);
      return;
    }

    await loadTickets();

    notifications.show({
      title: "Success",
      message: "Ticket deleted successfully!",
      color: "green",
    });

    setDeletingTicket(null);

    }finally {
    isDeletingRef.current = false;
    setIsDeleting(false);
    }

  }


  return (
    <>
    <main className="relative mx-auto w-full max-w-5xl px-6 py-8">
      <div className="absolute right-6 top-8">
        <Button
          variant="default"
          size="sm"
          lightHidden
          onClick={() => setColorScheme("light")}
        >
          Light mode
        </Button>

        <Button
          variant="default"
          size="sm"
          darkHidden
          onClick={() => setColorScheme("dark")}
        >
          Dark mode
        </Button>
      </div>
    <h1 className="mb-8 text-center">NorthSide Support Tickets </h1>
      <Group align="center" 
      gap="sm"
      className="mx-auto w-full max-w-2xl"
      >
        <TextInput
          placeholder="Search tickets..."
          style={{ flex: 1}}
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.currentTarget.value)}
        />

        <Select
          placeholder="Filter by status"
          data={[
            { value: "all", label: "All Tickets" },
            { value: "open", label: "Open" },
            { value: "in progress", label: "In Progress" },
            { value: "resolved", label: "Resolved" },
          ]}
          value={statusFilter}
          onChange={(value) => setStatusFilter(value ?? "all")}
        />

        <Button onClick={() => setCreateModalOpened(true)}>Create Ticket</Button>
        <Modal
          opened={createModalOpened}
          onClose={() => setCreateModalOpened(false)}
          title="Create Ticket"
          centered
        >
        <form onSubmit={handleCreateTicket}>
          <TextInput
          label="Staff Name:"
          placeholder="Enter your Full Name..."
          value={staffName}
          onChange={(event) => setStaffName(event.currentTarget.value)}
          required
          />

          <TextInput
            label="Ticket Title:"
            placeholder="Enter ticket title..."
            value={title}
            onChange={(event) => setTitle(event.currentTarget.value)}
            required
          />

          <Textarea
            label="Description"
            placeholder="Describe the issue..."
            value={description}
            onChange={(event) => setDescription(event.currentTarget.value)}
            required
          />

          <Group justify="flex-end" mt="md">
            <Button 
              type="button"
              variant="default" 
              onClick={() => setCreateModalOpened(false)}
            >
            Cancel
            </Button>


            <Button 
                type="submit"
                loading={isSubmitting}
                disabled={isSubmitting}
              >
                Submit
            </Button>


          </Group>
        </form>
        </Modal>
      </Group>
      
      <Modal
      opened={selectedTicket !== null}
      onClose={() => setSelectedTicket(null)}
      title="Ticket Details"
      centered
      >
        {selectedTicket && (
          <>
          
           <Stack gap="md">

          <div>
            <Text size="sm" c="dimmed" fw={600}>Ticket Title</Text>
            <Text fw={600}>{selectedTicket.title}</Text>
          </div>

          <Divider />

          <div>
            <Text size="sm" c="dimmed" fw={600}>Description</Text>
            <Text>{selectedTicket.description}</Text>
          </div>

          <Divider />

          <div>
            <Text size="sm" c="dimmed" fw={600}>Created By</Text>
            <Text>{selectedTicket.staff_name}</Text>
          </div>

          <Divider />

          <div>
            <Text size="sm" c="dimmed" fw={600}>Status</Text>
            <Badge
              color={
                selectedTicket.status === "open" ? "blue" : selectedTicket.status === "in progress" ? "orange": "green"
              }
              variant="light"
            >
              {selectedTicket.status}
            </Badge>
          </div>

          <Divider />

          <div>
            <Text size="sm" c="dimmed" fw={600}>Created At</Text>
            <Text>
              {new Date(selectedTicket.created_at).toLocaleString()}
            </Text>
          </div>

        </Stack>
          </>

        )}
      </Modal>
      
      <Modal 
        opened={editingTicket !== null}
        onClose={() => setEditingTicket(null)}
        title = "Edit Ticket"
        centered
      >

        <form onSubmit={handleUpdateTicket}>
          <TextInput
            label="Staff Name:"
            value={editStaffName}
            onChange={(event) => setEditStaffName(event.currentTarget.value)}
            required
          />
          
          <TextInput
            label="Ticket Title:"
            value={editTitle}
            onChange={(event) => setEditTitle(event.currentTarget.value)}
            required          
          
          />

          <Textarea
            label="Description:"
            value={editDescription}
            onChange={(event) => setEditDescription(event.currentTarget.value)}
            required
        
          />

          <Select
            label="Ticket Status:"
            placeholder="Select ticket status"
            data={[
              { value: "open", label: "Open" },
              { value: "in progress", label: "In Progress" },
              { value: "resolved", label: "Resolved" },
            ]}
            value={editStatus}
            onChange={(value) => setEditStatus(value ?? "")}
            required
          />

          <Group justify="flex-end" mt="md">
            <Button
              type="button"
              variant="default"
              onClick={() => setEditingTicket(null)}
            >


              Cancel
            </Button>

            <Button 
                loading={isUpdating}
                disabled={isUpdating}
                type = "submit"
              >
              Save Changes
            </Button>


          </Group>

        </form>

      </Modal>

      <Modal
        opened={deletingTicket !== null}
        onClose={() => setDeletingTicket(null)}
        title="Confirm Deletion"
        centered
      >
        <Stack gap="md">

          <Text>
            Are you sure you want to delete this ticket?
          </Text>

          <Text fw={600}>
            {deletingTicket?.title}
          </Text>

          <Group justify="flex-end">
            <Button
              variant="default"
              onClick={() => setDeletingTicket(null)}
            >
              Cancel
            </Button>

            <Button
                color="red"
                loading={isDeleting}
                disabled={isDeleting}
                onClick={handleDeleteTicekt}
              >
              Delete
            </Button>

          </Group>

        </Stack>


      </Modal>

      <h2 className="mt-10 mb-6 text-center"> All Tickets</h2>
      <ul>
        {filteredTickets.map((ticket) => (
          <li 
              key={ticket.id}
              onClick={() => setSelectedTicket(ticket)}
              className="ticket-card relative mx-auto mb-4 w-full max-w-xl cursor-pointer rounded-lg border p-4 text-center shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-xl"
            >
            <div className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
              <Menu shadow="md" width={160} position="bottom-end">
                <Menu.Target>
                  <Button
                    type="button"
                    variant="subtle"
                    onClick={(event) => {event.stopPropagation();}}
                  >
                  ...

                  </Button>
                </Menu.Target>

                <Menu.Dropdown>
                  <Menu.Item 
                    onClick={(event) => {
                      event.stopPropagation();

                      setEditTitle(ticket.title);
                      setEditDescription(ticket.description);
                      setEditStaffName(ticket.staff_name);
                      setEditStatus(ticket.status);
                      setEditingTicket(ticket);
                      
                      
                    }}>

                    Edit Ticket

                  </Menu.Item>

                  <Menu.Item 
                    color="red"
                    onClick={(event) => {
                      event.stopPropagation();
                      setDeletingTicket(ticket);
                    }}
                  >

                    Delete Ticket

                  </Menu.Item>

                </Menu.Dropdown>
              </Menu>
            </div>
            <p>{ticket.title}</p>

            <p className="opacity-70">
              Created by: {ticket.staff_name}
            </p>
          
            <div className=" mt-3 text-left">
              <Badge
                color={
                  ticket.status === "open"
                    ? "blue"
                    : ticket.status === "in progress"
                      ? "orange"
                      : "green"
                }
                variant="light"
              >
                {ticket.status}
              </Badge>
            </div>
          </li>
        ))}

      </ul>

      </main>
      
      </>
    );
}
