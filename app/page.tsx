"use client";
import { use, useEffect, useState } from "react";
import { supabase } from "./lib/supabase";
import type { Ticket } from "./lib/supabase";
import { Button, Group, TextInput, Modal, Textarea, Divider, Stack, Text, Badge, Menu, useComputedColorScheme, useMantineColorScheme } from "@mantine/core";
import { notifications } from "@mantine/notifications";
export default function Home() {

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [searchTerm, setSearchTerm] = useState("")
  const [createModalOpened, setCreateModalOpened] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [staffName, setStaffName] = useState("");
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);

  const [editingTicket, setEditingTicket] = useState<Ticket | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editStaffName, setEditStaffName] = useState("");


  const [deletingTicket, setDeletingTicket] = useState <Ticket | null>(null);

  const { setColorScheme } = useMantineColorScheme();
  const computedColorScheme = useComputedColorScheme("light", { getInitialValueInEffect: true });
  
  // Switches between light and dark mode.
  const toggleColorScheme = () => {
    setColorScheme(computedColorScheme === "dark" ? "light" : "dark");
  };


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
    const { error } = await supabase
      .from("tickets")
      .insert({
        title: title,
        description: description, 
        staff_name: staffName
      })
    
      if(error){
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
  };

  

  const filteredTickets = tickets.filter((ticket) =>
    ticket.title.toLowerCase().includes(searchTerm.toLowerCase())||
    ticket.description.toLowerCase().includes(searchTerm.toLowerCase())||
    ticket.staff_name.toLowerCase().includes(searchTerm.toLowerCase())
  
  );

  // Updates the selected ticket in Supabase.
  const handleUpdateTicket = async (event: React.FormEvent) => {
    event.preventDefault();

    if(!editingTicket){
      return;
    }

    const { error } = await supabase
      .from("tickets")
      .update({
        title: editTitle,
        description: editDescription,
        staff_name: editStaffName

      })

      .eq("id", editingTicket.id)

    if (error){
      notifications.show({
        title: "Error",
        message: error.message,
        color: "red",
      });

      console.log(error.message)
      return;
    }

    await loadTickets();

    notifications.show({
      title: "Success",
      message: "Ticket updated successfully!",
      color: "green",

    });

    setEditingTicket(null);
  
  }

  // Deletes the selected ticket from Supabase.
  const handleDeleteTicekt = async () => {

    if(!deletingTicket){
      return;
    }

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

  }


  return (
    <>
    <main className="relative mx-auto w-full max-w-5xl px-6 py-8">
      <div className="absolute right-6 top-8">
        <Button variant="default" size="sm" onClick={toggleColorScheme}>
          {computedColorScheme === "dark" ? "Light mode" : "Dark mode"}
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


              <Button type="submit">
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
            <Badge color="green" variant="light">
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

          <Group justify="flex-end" mt="md">
            <Button
              type="button"
              variant="default"
              onClick={() => setEditingTicket(null)}
            >


              Cancel
            </Button>

            <Button type = "submit">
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

          <Group justify="felx-end">
            <Button
              variant="default"
              onClick={() => setDeletingTicket(null)}
            >
              Cancel
            </Button>

            <Button
              color="red"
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
              className=" relative mx-auto mb-4 w-full max-w-xl rounded-lg border p-4 text-center shadow-sm"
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
                      setEditStaffName(ticket.staff_name)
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
          
            <p className=" mt-3 text-left opacity-70">
              Status: {ticket.status}
            </p>
          </li>
        ))}

      </ul>

      </main>
      
      </>
    );
}
